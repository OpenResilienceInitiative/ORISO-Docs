"""Operator archival of inactive generations; synthetic trees, not host evidence."""
import unittest,tempfile,pathlib,json,hashlib,tarfile,os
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

    def journal(self,attempt,state,target,link=None,at=1000):
        directory=self.journals/attempt;directory.mkdir(parents=True)
        state_file=directory/'state.json'
        state_file.write_text(json.dumps({'state':state,'pointers':[{'path':str(link or self.link),'target':target}]}))
        os.utime(state_file,(at,at))

    def remaining(self):
        return sorted(p.name for p in self.generations.iterdir())

    def test_dry_run_lists_only_inactive_generations_and_changes_nothing(self):
        lines=[];run(self.link,self.journals,self.archive,False,lines.append)
        self.assertEqual(lines,['keep live      live','keep           rollback',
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
        (self.journals/'48059962847-2/state.json').unlink();(self.journals/'48059962847-2').rmdir()
        with self.assertRaisesRegex(ValueError,'rollback generation is unknown'):
            run(self.link,self.journals,self.archive,False,lambda line:None)
        self.journal('next','committed',str(self.generations/'rollback'))
        with patch.object(archive_generations,'same_volume',return_value=True):
            with self.assertRaisesRegex(ValueError,'free no space'):
                run(self.link,self.journals,self.archive,False,lambda line:None)
        self.assertEqual(self.remaining(),['.sources-staging','live','old-a','old-b','rollback'])

    def test_rerun_that_reused_the_live_generation_keeps_the_earlier_rollback(self):
        self.journal('rerun','committed',str(self.generations/'live'),at=2000)
        run(self.link,self.journals,self.archive,True,lambda line:None)
        self.assertEqual(self.remaining(),['.sources-staging','live','rollback'])

    def test_static_previous_link_and_interrupted_staging_are_respected(self):
        root=pathlib.Path(self.temp.name)/'static';releases=root/'releases'
        for name in ('old','previous-release','live'):(releases/name).mkdir(parents=True)
        link=root/'current';link.symlink_to(releases/'live');(root/'previous').symlink_to(releases/'previous-release')
        self.journal('static','committed',str(releases/'live'),link=link,at=3000)
        lines=[];run(link,self.journals,self.archive,False,lines.append)
        self.assertEqual(lines,['keep live      live','keep           previous-release','would archive  old (0 MiB)'])
        (releases/'next.staging').mkdir()
        with self.assertRaisesRegex(ValueError,'interrupted install'):
            run(link,self.journals,self.archive,False,lambda line:None)

    def test_journal_without_state_stops_archival(self):
        (self.journals/'crashed').mkdir()
        with self.assertRaisesRegex(ValueError,'crashed has no state'):
            run(self.link,self.journals,self.archive,False,lambda line:None)

    def test_journals_beside_the_generations_are_never_archived(self):
        root=pathlib.Path(self.temp.name)/'runtime'
        for name in ('release-old','release-live'):(root/name).mkdir(parents=True)
        link=root/'current';link.symlink_to(root/'release-live')
        journals=root/'attempts';(journals/'one').mkdir(parents=True)
        (journals/'one/state.json').write_text(json.dumps({'state':'committed','pointers':[{'path':str(link),'target':None}]}))
        lines=[];run(link,journals,self.archive,False,lines.append)
        self.assertEqual(lines,['keep live      release-live','would archive  release-old (0 MiB)'])

if __name__=='__main__':unittest.main()
