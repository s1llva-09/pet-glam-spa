import http.server, os, sys, json
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist')
MODE=sys.argv[1] if len(sys.argv)>1 else 'fallback'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
    def do_GET(s):
        p=s.path.split('?')[0].split('#')[0]
        if p=='/api/reviews':
            body={'ok':False,'url':'https://maps.google.com'} if MODE=='fallback' else {'ok':True,'rating':4.9,'count':313,'lastMonth':9,'url':'https://maps.google.com','faces':[{'name':'Ana Test','photo':''}]*0,'reviews':[{'author':'Pet Parent %d'%i,'photo':'','rating':5 if i!=4 else 2,'date':'2026-11-%02dT10:00:00Z'%(25-i*2),'text':('Great and efficient service! The staff was so kind and accommodating. They fit my dog in the same day and he looks great. '*(1+i%3)).strip()} for i in range(12)]}
            b=json.dumps(body).encode(); s.send_response(200); s.send_header('Content-Type','application/json'); s.end_headers(); s.wfile.write(b); return
        if p=='/api/hours':
            body={'ok':False,'salons':{}} if MODE=='fallback' else {'ok':True,'salons':{'tampa':{'week':{'1':[8.5,18]},'special':{'2027-01-01':None,'2026-12-31':[9,14]}},'largo':{'week':{},'special':{'2027-01-01':None}}}}
            b=json.dumps(body).encode(); s.send_response(200); s.send_header('Content-Type','application/json'); s.end_headers(); s.wfile.write(b); return
        if p!='/' and '.' not in os.path.basename(p) and os.path.exists(ROOT+p+'.html'): s.path=p+'.html'
        return super().do_GET()
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2]) if len(sys.argv)>2 else 8766),H).serve_forever()
