import contextlib
from datetime import datetime, timezone
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from bundle_contract_test import fixture
from bundle import dev_context
from bundle.cli import pull_main
from bundle.context import MAX_BYTES
from bundle.contract import ContractError, seal
from bundle.pipeline import run


class DevContextTests(unittest.TestCase):
    def test_cli_reuses_snapshot_until_the_published_ref_changes(self):
        with tempfile.TemporaryDirectory() as work:
            root = Path(work)
            remote = root / "publication"
            remote.mkdir()
            run(["git", "init"], cwd=remote)
            cache = root / "cache"
            snapshot = remote / dev_context.SNAPSHOT

            def publish(stage_name):
                generation = root / stage_name
                sources = fixture(generation, datetime.now(timezone.utc), "ORISO-Docs")
                manifest = seal(generation, sources)
                # The query snapshot needs no Supergraph payload or repository graph bytes.
                for scope in ("ORISO-Docs", "ORISO-Supergraph"):
                    (generation / scope / ".understand-anything/knowledge-graph.json").unlink()
                dev_context.pack(generation, snapshot)
                run(["git", "add", snapshot.name], cwd=remote)
                run(["git", "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                     "commit", "-m", stage_name], cwd=remote)
                run(["git", "update-ref", dev_context.REF, "HEAD"], cwd=remote)
                return manifest["generationId"]

            def query(*args):
                with contextlib.redirect_stdout(io.StringIO()) as output:
                    self.assertEqual(pull_main(["--dev", "--cache-dir", str(cache), *args]), 0)
                value = output.getvalue()
                self.assertLessEqual(len(value.encode()), MAX_BYTES)
                return json.loads(value)

            with patch.object(dev_context, "REMOTE", remote.as_uri()), \
                    patch.object(dev_context, "run", wraps=run) as git:
                first = publish("first")
                overview = query("--overview")
                self.assertEqual(overview["generationId"], first)
                self.assertEqual(overview["channel"], "dev-nightly")
                result = query("--query", "a.ts", "--limit", "3")
                self.assertEqual(result["generationId"], first)
                self.assertEqual(result["sourceVerification"], "nightly-snapshot")
                self.assertEqual(result["scopes"], ["ORISO-Platform"])
                self.assertEqual(result["hits"][0]["relations"][0]["node"]["name"], "b.ts")
                self.assertEqual(sum("fetch" in call.args[0] for call in git.call_args_list), 1)

                second = publish("second")
                self.assertEqual(query("--overview")["generationId"], second)
                self.assertEqual(sum("fetch" in call.args[0] for call in git.call_args_list), 2)

    def test_publisher_rejects_nonpublic_inputs(self):
        with tempfile.TemporaryDirectory() as work:
            generation = Path(work) / "generation"
            sources = fixture(generation, datetime.now(timezone.utc))
            seal(generation, sources)
            with self.assertRaisesRegex(ContractError, "only public sources"):
                dev_context.pack(generation, Path(work) / dev_context.SNAPSHOT)
