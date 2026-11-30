# Prompt: remove the dependency and all legacy restaurant naming.
# Reason: keep scanner progress reporting and network requests in a neutral shared module.
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                    '(KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'nl-NL,nl;q=0.9,en;q=0.8'}
EVENT_PREFIX = '@@TECHKES@@ '


def emit(event, **fields):
    fields['event'] = event
    try:
        print(EVENT_PREFIX + json.dumps(fields, ensure_ascii=False), flush=True)
    except Exception:
        pass


def fail(msg):
    emit('error', message=msg)
    sys.exit('Error: ' + msg)


def fetch(url):
    try:
        req = urllib.request.Request(url, headers=UA)
        with urllib.request.urlopen(req, timeout=60) as response:
            return response.read().decode('utf-8', errors='replace')
    except urllib.error.HTTPError as error:
        if error.code != 403:
            fail('could not fetch page (HTTP %s) from %s' % (error.code, url))
    except urllib.error.URLError as error:
        fail('could not fetch page: %s' % error.reason)
    try:
        result = subprocess.run(
            ['curl', '-sS', '-L', '--max-time', '60', '-A', UA['User-Agent'],
             '-H', 'Accept: ' + UA['Accept'], '-H', 'Accept-Language: ' + UA['Accept-Language'], url],
            capture_output=True, timeout=90)
    except FileNotFoundError:
        fail('page fetch was blocked (HTTP 403) and curl is not available as a fallback.')
    if result.returncode != 0 or not result.stdout:
        fail('could not fetch page (curl exit %s): %s' %
             (result.returncode, result.stderr.decode('utf-8', 'replace').strip()))
    return result.stdout.decode('utf-8', errors='replace')


def download(url, dest):
    try:
        req = urllib.request.Request(url, headers=UA)
        with urllib.request.urlopen(req, timeout=60) as response, open(dest, 'wb') as output:
            output.write(response.read())
        return
    except Exception:
        pass
    result = subprocess.run(['curl', '-sS', '-L', '--max-time', '60',
                             '-A', UA['User-Agent'], '-o', dest, url],
                            capture_output=True, timeout=90)
    if result.returncode != 0 or not os.path.exists(dest) or os.path.getsize(dest) == 0:
        raise RuntimeError(result.stderr.decode('utf-8', 'replace').strip() or 'curl failed')
