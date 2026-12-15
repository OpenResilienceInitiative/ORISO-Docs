"""Operator archival of inactive generations; synthetic trees, not host evidence."""
import unittest,tempfile,pathlib,json,hashlib,tarfile
from unittest.mock import patch
import archive_generations
from archive_generations import run

class ArchiveGenerationsTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();root=pathlib.Path(self.temp.name)
        self.generations=root/'sources/generations';self.archive=root/'archive';self.journals=root/'hub/activation-attempts'
        for name in ('old-a','old-b','rollback','live'):
            tree=self.generations/name/'ORISO-Frontend';tree.mkdir(parents=True)
            (tree/'source.txt').write_text(name);(tree/'alias').symlink_to('source.txt')
        (self.generations/'.sources-staging').mkdir()
        self.link=root/'sources/current';self.link.symlink_to(self.generations/'live')
        self.archive.mkdir()
        self.journal('48059962847-2','committed',str(self.generations/'rollback'))
        patcher=patch.object(archive_generations,'same_volume',return_value=False);patcher.start();self.addCleanup(patcher.stop)
        self.addCleanup(self.temp.cleanup)

    def journal(self,attempt,state,target):
        directory=self.journals/attempt;directory.mkdir(parents=True)
        (directory/'state.json').write_text(json.dumps({'state':state,'pointers':[{'path':str(self.link),'target':target}]}))

    def remaining(self):
        return sorted(p.name for p in self.generations.iterdir())

    def test_dry_run_lists_only_inactive_generations_and_changes_nothing(self):
        lines=[];run(self.link,self.journals,self.archive,False,lines.append)
        self.assertEqual(lines,['keep live      live','keep rollback  rollback',
                                'would archive  old-a (0 MiB)','would archive  old-b (0 MiB)'])
        self.assertEqual(self.remaining(),['.sources-staging','live','old-a','old-b','rollback'])
        self.assertEqual(list(self.archive.iterdir()),[])

    def test_apply_archives_with_checksum_and_keeps_live_rollback_and_staging(self):
        run(self.link,self.journals,self.archive,True,lambda line:None)
        self.assertEqual(self.remaining(),['.sources-staging','live','rollback'])
        for name in ('old-a','old-b'):
            archive=self.archive/f'{name}.tar.gz'
            digest,file=(self.archive/f'{name}.tar.gz.sha256').read_text().split()
            self.assertEqual((digest,file),(hashlib.sha256(archive.read_bytes()).hexdigest(),archive.name))
            with tarfile.open(archive) as tar:
                self.assertEqual(tar.extractfile(f'{name}/ORISO-Frontend/source.txt').read(),name.encode())
                self.assertEqual(tar.getmember(f'{name}/ORISO-Frontend/alias').linkname,'source.txt')

    def test_failed_verification_keeps_the_tree_and_removes_the_partial_archive(self):
        with patch.object(archive_generations,'listing_of_archive',return_value={}):
            with self.assertRaisesRegex(ValueError,'differs from the tree; tree kept'):
                run(self.link,self.journals,self.archive,True,lambda line:None)
        self.assertIn('old-a',self.remaining())
        self.assertEqual(list(self.archive.iterdir()),[])

    def test_unfinished_or_blocked_activation_stops_archival(self):
        for state in ('activating','rollback-blocked'):
            with self.subTest(state=state):
                self.journal(state,state,None)
                with self.assertRaisesRegex(ValueError,f'is {state}; inspect'):
                    run(self.link,self.journals,self.archive,True,lambda line:None)
                (self.journals/state/'state.json').unlink();(self.journals/state).rmdir()
        self.assertIn('old-a',self.remaining())

    def test_unknown_rollback_or_same_volume_archive_is_refused(self):
        (self.journals/'48059962847-2/state.json').unlink()
        with self.assertRaisesRegex(ValueError,'rollback generation is unknown'):
            run(self.link,self.journals,self.archive,False,lambda line:None)
        self.journal('next','committed',str(self.generations/'rollback'))
        with patch.object(archive_generations,'same_volume',return_value=True):
            with self.assertRaisesRegex(ValueError,'free no space'):
                run(self.link,self.journals,self.archive,False,lambda line:None)
        self.assertEqual(self.remaining(),['.sources-staging','live','old-a','old-b','rollback'])

if __name__=='__main__':unittest.main()
