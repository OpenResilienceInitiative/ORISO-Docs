"""Wait until a freshly started viewer service answers HTTP on its published host port."""
import argparse,time,urllib.request,urllib.error,pathlib,sys
import os
import subprocess
import yaml

def host_port(compose,service):
    ports=yaml.safe_load(pathlib.Path(compose).read_text())['services'][service].get('ports',[])
    published={int(str(p['published'] if isinstance(p,dict) else str(p).split(':')[-2] if len(str(p).split(':'))>1 else str(p)).split('/')[0]) for p in ports}
    if len(published)!=1:raise ValueError('One explicit published port required: '+service)
    return next(iter(published))

def wait(port,timeout=240,interval=2,fetch=None):
    # Docker accepts TCP on a published port before the app listens, so only a real HTTP answer counts.
    deadline=time.monotonic()+timeout
    while True:
        try:
            (fetch or (lambda url:urllib.request.urlopen(url,timeout=5).close()))(f'http://127.0.0.1:{port}/')
            return True
        except urllib.error.HTTPError as e:e.close();return True
        except Exception:
            if time.monotonic()>=deadline:return False
            time.sleep(interval)


def memory_at_readiness(compose, service):
    def command(*args):
        return subprocess.check_output(args, text=True, timeout=5, stderr=subprocess.DEVNULL).split()

    try:
        containers = command('docker', 'compose', '-f', compose, 'ps', '-q', service)
        if len(containers) != 1:
            return None
        for peak_path, current_path, version in (
            ('memory.peak', 'memory.current', 'v2'),
            ('memory/memory.max_usage_in_bytes', 'memory/memory.usage_in_bytes', 'v1'),
        ):
            try:
                counters = command('docker', 'exec', containers[0], 'cat',
                                   '/sys/fs/cgroup/' + current_path, '/sys/fs/cgroup/' + peak_path)
                current, peak = map(int, counters)
                if 0 < current <= peak:
                    return peak, current, version
            except (subprocess.SubprocessError, ValueError):
                continue
    except (OSError, subprocess.SubprocessError):
        pass
    return None


def record_memory(compose, service, ready):
    measured = memory_at_readiness(compose, service)
    if measured:
        peak, current, version = measured
        mib = 1024 ** 2
        values = f'{peak / mib:.1f} | {current / mib:.1f} | cgroup {version}'
    else:
        values = '— | — | unavailable'
    row = f'| {service} | {"HTTP ready" if ready else "timed out"} | {values} |'
    print('Viewer startup memory: ' + row)
    if summary := os.environ.get('GITHUB_STEP_SUMMARY'):
        try:
            with open(summary, 'a', encoding='utf-8') as output:
                output.write(row + '\n')
        except OSError:
            print('Could not write viewer startup memory to the Actions summary', file=sys.stderr)


if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--compose',required=True);p.add_argument('--service',required=True);p.add_argument('--timeout',type=float,default=240);p.add_argument('--record-memory',action='store_true');a=p.parse_args()
    try:port=host_port(a.compose,a.service)
    except Exception:raise SystemExit('Viewer port binding refused; inspect approved Compose configuration privately')
    ready = wait(port,a.timeout)
    if a.record_memory:
        record_memory(a.compose, a.service, ready)
    if not ready:raise SystemExit('Viewer did not answer HTTP in time: '+a.service)
    print('Viewer answers HTTP: '+a.service)
