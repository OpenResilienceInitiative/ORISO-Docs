"""Validated immutable public source installation; never prints source bodies/tokens."""
import argparse,json,os,pathlib,shutil,subprocess,sys,tempfile,hashlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
from bundle.contract import validate
POLICY=pathlib.Path(__file__).resolve().parents[2]/'truth-chain/public-repositories.json'
def clone_public(repository,sha,target):
    # Retained releases need a clean detached tree, not every branch and tag.
    url='https://github.com/OpenResilienceInitiative/'+repository
    def git(command,*args):
        try:
            subprocess.run(['git',command,*args],cwd=target,check=True,
                           stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,env={**os.environ,'LC_ALL':'C'})
        except subprocess.CalledProcessError as error:
            # Measure before the staging tree is removed. Never print raw Git stderr.
            reason=' (no space left on device)' if b'No space left on device' in error.stderr else ''
            # Inode exhaustion also reports "No space left on device", so show both.
            fs=os.statvfs(target)
            raise RuntimeError(f'{repository}: git {command} failed (exit {error.returncode}){reason}, '
                               f'{fs.f_bavail*fs.f_frsize//(1024*1024)} MiB and {fs.f_favail} inodes free on source volume') from None
    pathlib.Path(target).mkdir()
    git('init','--quiet')
    git('fetch','--quiet','--depth=1','--no-tags',url,sha)
    git('checkout','--quiet','--detach',sha)

def check_capacity(parent):
    """Estimate a full staging tree from the active release without following nested links."""
    current=parent.parent/'current'
    blocks=entries=0
    if current.is_symlink():
        previous=current.resolve(strict=True)
        if previous.parent!=parent.resolve():
            raise ValueError('Active generation must belong to the source generations directory')
        def fail(error):
            raise error
        for directory,dirs,files in os.walk(previous,onerror=fail):
            entries+=len(dirs)+len(files)
            for name in files:
                blocks+=os.lstat(os.path.join(directory,name)).st_blocks
    fs=os.statvfs(parent)
    mib=1024**2
    # Keep temporary pack files and unrelated host writes outside the staging estimate.
    budget=blocks*512+512*mib
    free=fs.f_bavail*fs.f_frsize
    if free<budget or (fs.f_files and fs.f_favail<entries+4096):
        raise RuntimeError(f'Source capacity before staging: {free//mib} MiB free, '
                           f'{(budget+mib-1)//mib} MiB estimated, {fs.f_favail} free inodes, '
                           f'{entries+4096} estimated. Expand storage or archive inactive releases.')

def install_sources(generation,source_root,clone=clone_public):
    generation=pathlib.Path(generation);source_root=pathlib.Path(source_root)
    validate(generation)
    manifest=json.loads((generation/'manifest.json').read_text());allowed=json.loads(POLICY.read_text())['repositories']
    assert all(s['repository'] in allowed for s in manifest['sources']), 'Only verified public sources may be installed'
    if not manifest.get('release'):raise ValueError('Verified platform release required; branch previews cannot activate public viewers')
    name=manifest['generationId']+'-'+hashlib.sha256((generation/'manifest.json').read_bytes()).hexdigest()[:16]
    target=source_root/'generations'/name;target.parent.mkdir(parents=True,exist_ok=True)
    if target.exists():
        validate(target/'graph-generation')
        if (target/'graph-generation/manifest.json').read_bytes()!=(generation/'manifest.json').read_bytes():raise ValueError('Immutable source generation manifest changed')
        for source in manifest['sources']:
            repo=target/source['repository']
            if subprocess.check_output(['git','-C',str(repo),'rev-parse','HEAD'],text=True).strip()!=source['sourceSHA'] or subprocess.check_output(['git','-C',str(repo),'status','--porcelain','--ignored'],text=True).strip():raise ValueError('Immutable source checkout changed')
    else:
        check_capacity(target.parent)
        stage=pathlib.Path(tempfile.mkdtemp(prefix='.sources-',dir=target.parent))
        try:
            for source in manifest['sources']:
                repo=stage/source['repository'];clone(source['repository'],source['sourceSHA'],repo)
                actual=subprocess.check_output(['git','-C',str(repo),'rev-parse','HEAD'],text=True).strip()
                if actual!=source['sourceSHA']:raise ValueError('Source revision mismatch')
                if subprocess.check_output(['git','-C',str(repo),'status','--porcelain','--ignored'],text=True).strip():raise ValueError('Source checkout is dirty; installation refused')
            shutil.copytree(generation,stage/'graph-generation');stage.rename(target)
        finally:
            if stage.exists():shutil.rmtree(stage)
    # mkdtemp creates the staging directory as 0700; the viewer container runs as a different user and must read /sources.
    target.chmod(0o755)
    current=source_root/'current'
    if current.exists() and not current.is_symlink():raise ValueError('Existing source root needs explicit operator migration')
    pending=source_root/'current.pending'
    if pending.is_symlink() or pending.exists():raise ValueError('Pending source activation needs inspection')
    pending.symlink_to(target.resolve());pending.replace(current)
    return target
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--generation',required=True);p.add_argument('--source-root',required=True);a=p.parse_args()
    try:print(install_sources(a.generation,a.source_root))
    except Exception as e:raise SystemExit(str(e))
