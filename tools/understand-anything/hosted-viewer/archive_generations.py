"""Archive inactive Understand generations to another volume. Operator-run; dry run by default.

Keeps the live generation and the one the last committed activation replaced (its
rollback). An archive is compared file by file with its tree before the tree is removed.
Run it between releases, never during one.
"""
import argparse,hashlib,json,os,pathlib,shutil,sys,tarfile

def _sha256(stream):
    digest=hashlib.sha256()
    for chunk in iter(lambda:stream.read(1<<20),b''):digest.update(chunk)
    return digest.hexdigest()

def _target(link,target):
    return (pathlib.Path(link).parent/target).resolve()

def _layout(link,live):
    # Source: root/current -> root/generations/x. Runtime: root/{current,previous} -> root/release-x.
    # Static and hub: root/{current,previous} -> root/releases/x.
    return {link.parent,live.parent}|({live.parent.parent} if live.parent.name=='releases' else set())

def protected(link,journals):
    """Return (live, kept) for one current link; refuse while any activation or install needs inspection."""
    link=pathlib.Path(link)
    if not link.is_symlink():raise ValueError(f'{link} must be the link to the live generation')
    live=_target(link,os.readlink(link))
    committed=[]
    for attempt in sorted(pathlib.Path(journals).iterdir()):
        state=attempt/'state.json'
        if not state.is_file():raise ValueError(f'Activation {attempt.name} has no state; inspect it before archiving')
        record=json.loads(state.read_text())
        if record.get('state')=='committed':committed.append((state.stat().st_mtime,record))
        elif record.get('state')!='rolled-back':
            raise ValueError(f'Activation {attempt.name} is {record.get("state")}; inspect it before archiving')
    if not committed:raise ValueError('No committed activation journal; the rollback generation is unknown')
    rollback=None;recorded=False
    # A rerun of the same release reuses the live generation; its rollback is the one before that.
    for _,record in sorted(committed,key=lambda item:item[0],reverse=True):
        matches=[p for p in record['pointers'] if os.path.normpath(p['path'])==os.path.normpath(str(link))]
        if len(matches)>1:raise ValueError(f'Activation journal records {link} twice; inspect it before archiving')
        if not matches:continue
        recorded=True
        if matches[0]['target'] and _target(link,matches[0]['target'])!=live:
            rollback=_target(link,matches[0]['target']);break
    if not recorded:raise ValueError(f'No committed activation records {link}; pass the same path as the workflow')
    kept={live}|({rollback} if rollback else set())
    for directory in _layout(link,live):
        for entry in directory.iterdir():
            if entry.name.endswith(('.pending','.staging')):raise ValueError(f'{entry} is left from an interrupted install; inspect it before archiving')
            # previous and any other link the installers keep point at generations they still use.
            if entry.is_symlink():kept.add(entry.resolve())
    return live,kept

def candidates(live,kept,never):
    """Sibling generation directories of the live one; hidden entries are staging or install trees."""
    def holds(tree,path):
        path=path.resolve()
        return path==tree or tree in path.parents
    return sorted(p for p in live.parent.iterdir()
                  if p.is_dir() and not p.is_symlink() and not p.name.startswith('.') and p.resolve() not in kept
                  and not any(holds(p.resolve(),n) for n in never))

def same_volume(a,b):
    return os.stat(a).st_dev==os.stat(b).st_dev

def listing_of_tree(tree):
    entries={tree.name:'dir'}
    for directory,dirs,files in os.walk(tree):
        for name in dirs+files:
            path=pathlib.Path(directory)/name
            key=path.relative_to(tree.parent).as_posix()
            if path.is_symlink():entries[key]='link:'+os.readlink(path)
            elif path.is_dir():entries[key]='dir'
            elif path.is_file():
                with path.open('rb') as f:entries[key]=_sha256(f)
            else:raise ValueError(f'Unsupported file type in generation: {key}')
    return entries

def listing_of_archive(archive):
    entries={}
    with tarfile.open(archive) as tar:
        for member in tar:
            if member.issym():entries[member.name]='link:'+member.linkname
            elif member.isdir():entries[member.name]='dir'
            elif member.isfile() or member.islnk():entries[member.name]=_sha256(tar.extractfile(member))
            else:raise ValueError(f'Unexpected archive member: {member.name}')
    return entries

def archive_tree(tree,destination):
    final=destination/(tree.name+'.tar.gz')
    if final.exists() or final.with_name(final.name+'.partial').exists():raise ValueError(f'{final} already exists')
    partial=final.with_name(final.name+'.partial')
    try:
        with tarfile.open(partial,'x:gz') as tar:tar.add(tree,arcname=tree.name)
        if listing_of_archive(partial)!=listing_of_tree(tree):raise ValueError(f'Archive of {tree.name} differs from the tree; tree kept')
        with partial.open('rb') as f:digest=_sha256(f)
        partial.replace(final)
        (destination/(final.name+'.sha256')).write_text(f'{digest}  {final.name}\n')
    finally:
        if partial.exists():partial.unlink()
    shutil.rmtree(tree)
    return final

def size_mib(tree):
    blocks=0
    for directory,_,files in os.walk(tree):
        for name in files:blocks+=os.lstat(os.path.join(directory,name)).st_blocks
    return blocks*512//(1024*1024)

def run(link,journals,destination,apply,out=print):
    destination=pathlib.Path(destination);never=[pathlib.Path(link),pathlib.Path(journals),destination]
    live,kept=protected(link,journals)
    if not destination.is_dir():raise ValueError(f'Archive directory {destination} must exist')
    if same_volume(destination,live.parent):raise ValueError('Archive directory is on the generation volume; archiving would free no space')
    out(f'keep live      {live.name}')
    for tree in sorted(kept-{live}):out(f'keep           {tree.name}')
    for tree in candidates(live,kept,never):
        if not apply:
            out(f'would archive  {tree.name} ({size_mib(tree)} MiB)');continue
        # Re-read the pointers per tree: an activation started meanwhile must not lose its rollback.
        live,kept=protected(link,journals)
        if tree.resolve() in kept:raise ValueError(f'{tree.name} became live or rollback; stopping')
        out(f'archived       {tree.name} -> {archive_tree(tree,destination)}')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--link',required=True,help='current link, exactly as the workflow passes it (e.g. "$UNDERSTAND_SOURCE_ROOT/current")')
    parser.add_argument('--journals',required=True,help='"$UNDERSTAND_HUB_ROOT/activation-attempts"')
    parser.add_argument('--archive',required=True,help='existing directory on another volume')
    parser.add_argument('--apply',action='store_true',help='archive and remove; without it only list')
    args=parser.parse_args()
    try:run(args.link,args.journals,args.archive,args.apply)
    except Exception as error:raise SystemExit(f'Archival stopped: {error}')
