# Prompt: remove the dependency and all legacy restaurant naming.
# Reason: protect the scanner's progress protocol and fetch behavior after moving the helpers.
import contextlib
import io
import json
import tempfile
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import MagicMock, patch

from scan_utils import EVENT_PREFIX, download, emit, fetch


class ScanUtilsTests(unittest.TestCase):
    def test_emit_progress_and_ignore_invalid_payloads(self):
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            emit('progress', phase='images', done=1, total=2)
            emit('invalid', value=object())
        lines = output.getvalue().splitlines()
        self.assertEqual(len(lines), 1)
        self.assertTrue(lines[0].startswith(EVENT_PREFIX))
        self.assertEqual(json.loads(lines[0][len(EVENT_PREFIX):]),
                         {'event': 'progress', 'phase': 'images', 'done': 1, 'total': 2})

    def test_fetch_decodes_utf8(self):
        response = MagicMock()
        response.__enter__.return_value.read.return_value = 'broodje café'.encode('utf-8')
        with patch('scan_utils.urllib.request.urlopen', return_value=response):
            self.assertEqual(fetch('https://example.com/'), 'broodje café')

    def test_fetch_uses_curl_on_403(self):
        error = urllib.error.HTTPError('https://example.com/', 403, 'Forbidden', {}, None)
        result = MagicMock(returncode=0, stdout=b'menu', stderr=b'')
        with patch('scan_utils.urllib.request.urlopen', side_effect=error), \
             patch('scan_utils.subprocess.run', return_value=result) as curl:
            self.assertEqual(fetch('https://example.com/'), 'menu')
            self.assertEqual(curl.call_args.args[0][-1], 'https://example.com/')

    def test_download_writes_response_bytes(self):
        response = MagicMock()
        response.__enter__.return_value.read.return_value = b'image data'
        with tempfile.TemporaryDirectory() as folder, \
             patch('scan_utils.urllib.request.urlopen', return_value=response):
            dest = Path(folder) / 'image.png'
            download('https://example.com/image.png', dest)
            self.assertEqual(dest.read_bytes(), b'image data')


if __name__ == '__main__':
    unittest.main()
