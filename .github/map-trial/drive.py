import re,subprocess,time,os,sys,html
P='org.jamaicachain.jamwallet';n=0;os.makedirs('shots',exist_ok=True);bad=[]
def adb(*a,**k): return subprocess.run(['adb',*a],capture_output=True,timeout=60,**k).stdout
def sh(c): return adb('shell',c).decode(errors='replace')
def shot(s):
    global n;n+=1;open(f'shots/{n:02}-{s}.png','wb').write(adb('exec-out','screencap','-p'))
def colours(tag):
    r=adb('exec-out','screencap');w,h=int.from_bytes(r[:4],'little'),int.from_bytes(r[4:8],'little');p=r[-w*h*4:]
    want={'petal':(0x8e,0xa6,0xff),'gold':(0xf2,0xb8,0x3b),'stem':(0x46,0xb5,0x7f)};from collections import Counter
    c=Counter();box={}
    for y in range(0,h,3):
        for x in range(0,w,3):
            i=(y*w+x)*4;q=(p[i],p[i+1],p[i+2]);c[q]+=1
            for k,v in want.items():
                if max(abs(a-b) for a,b in zip(q,v))<8:
                    b=box.setdefault(k,[x,y,x,y,0,x,y]);b[0]=min(b[0],x);b[1]=min(b[1],y);b[2]=max(b[2],x);b[3]=max(b[3],y);b[4]+=1
    print('LOOK',tag,(w,h),box,len(c),['%02x%02x%02x:%d'%(*k,v) for k,v in c.most_common(9)],flush=True);return box
def tap_flower(tag):
    b=colours(tag)['stem'];sh(f'input tap {b[5]} {b[6]-40}');time.sleep(2.5)
def tree(tag):
    print('TREE',tag,[(q[3].split('.')[-1],q[0] or q[1],q[2]) for q in nodes()],flush=True)
def nodes():
    sh('uiautomator dump /sdcard/u.xml');x=sh('cat /sdcard/u.xml');o=[]
    for m in re.finditer(r'<node [^>]*>',x):
        g=lambda k:html.unescape((re.search(k+r'="([^"]*)"',m[0]) or [0,''])[1])
        b=list(map(int,re.findall(r'\d+',g('bounds'))));o.append((g('text'),g('content-desc'),b,g('class')))
    return o
def find(t,wait=20,part=False,last=False):
    end=time.time()+wait
    while time.time()<end:
        h=[q for q in nodes() if any((t in s) if part else s==t for s in q[:2])]
        if h: return h[-1 if last else 0]
        time.sleep(1)
    raise Exception('not found: '+t)
def tap(t,**k):
    b=find(t,**k)[2];sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}');time.sleep(1.5)
def field(i,v):
    e=[q for q in nodes() if q[3].endswith('EditText')][i];b=e[2];sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}');time.sleep(1);sh("input text '"+v.replace(' ','%s')+"'");time.sleep(1);sh('input keyevent 111');time.sleep(1)
def step(name,f):
    try: f();print('OK',name,flush=True)
    except Exception as e: bad.append(name);print('FAIL',name,e,flush=True);print([q[:2] for q in nodes() if q[0] or q[1]][:40])
    shot(name)
def allow():
    for t in('While using the app','Only this time'):
        try: tap(t,wait=8);return
        except Exception: pass
for s in('window_animation_scale','transition_animation_scale','animator_duration_scale'): sh(f'settings put global {s} 0')
sh(f'am start -W -n {P}/.MainActivity');time.sleep(12)
def restore():
    tap('I have 12 words',wait=60);field(0,'legal winner thank year wave sausage worth useful legal winner thank yellow');tap('Continue')
    field(0,'one good plate');field(1,'one good plate');shot('password');tap('Open my wallet');find('Explore',wait=90)
step('restore',restore)
adb('emu','geo','fix','-76.7975','18.0104')
step('home',lambda:time.sleep(4))
step('explore',lambda:(tap('Explore'),time.sleep(10)))
step('ask',lambda:tap('Show where I am'))
step('locate',lambda:(tap('Use my location'),allow(),adb('emu','geo','fix','-76.7975','18.0104'),time.sleep(8),adb('emu','geo','fix','-76.7976','18.0105'),time.sleep(12)))
def why():
    colours('after locate');0
    print('LOC',sh("dumpsys location | grep -iE 'last location|gps provider|fused provider|enabled|jamwallet' | head -30"),adb('emu','geo','fix','-76.7976','18.0105'))
    print('PERM',sh("dumpsys package "+P+" | grep LOCATION"))
step('why',why)
step('tap-place',lambda:(tap_flower('street'),find('Open their site'),sh('input tap 540 400'),time.sleep(2)))
step('list-place',lambda:(tap('Show as a list'),time.sleep(2),tap('JERK',part=True),time.sleep(6),colours('place'),find('Open their site')))
step('site',lambda:(tap('Open their site'),time.sleep(12),))
step('close-site',lambda:(tap('Close the site'),time.sleep(3)))
step('list',lambda:tap('Show as a list'))
step('map-again',lambda:(tap('Show the map'),time.sleep(3)))
step('plus',lambda:tap('More'))
step('markets',lambda:tap('Markets',last=True))
step('back-to-map',lambda:(tap('Map'),time.sleep(3)))
card=open('.github/map-trial/card.txt').read()
step('card',lambda:(sh(f"am start -a android.intent.action.VIEW -d '{card}' {P}"),find('Add to my map',wait=20)))
step('card-on-map',lambda:(tap('Add to my map'),time.sleep(6)))
step('grant-camera',lambda:sh(f'pm grant {P} android.permission.CAMERA'))
step('game',lambda:(tap_flower('card'),find('Test Game Corner')))
step('play',lambda:(tap('Play'),time.sleep(12)))
step('camera-refused',lambda:(tap('Open camera',part=True),time.sleep(3),tree('camera'),find('NotAllowedError',part=True,wait=10)))
step('close-game',lambda:tap('Close the site'))
step('again',lambda:(colours('explore'),0))
def shop():
    tap('Add my shop');field(0,'Corner Patties');tap('Choose the place');time.sleep(6);colours('pin-far');tap('Go to where I am');time.sleep(6);colours('pin-near')
step('pin',shop)
step('chosen',lambda:(tap('Use this place'),find('Place chosen')))
step('my-shop',lambda:(tap('Save my shop'),find('Copy it as a link')))
step('counter-on-bar',lambda:(tap('See it on the map'),time.sleep(6),find('Counter')))
print('LOG',sh("logcat -d | grep -iE 'mbgl|ReactNativeJS|FATAL|pmtiles' | tail -40"))
print(sh('dumpsys meminfo '+P)[:900]);print('FAILED:',bad)
open('shots/log.txt','wb').write(adb('logcat','-d','-t','4000'))
sys.exit(bool(bad))
