async function ta(n) {
    const marker = document.querySelector('#seventv-extension');
    const source = new Blob([ATTACHED_WORKER, '\n;{const ch=new MessageChannel();self.onconnect({ports:[ch.port1]});self.postMessage({key:"7TVSafariReady"},[ch.port2]);}'], {type:'text/javascript'});
    for (let attempt=1; attempt<=3; attempt++) {
        marker.dataset.stage = 'Connecting worker '+attempt;
        const url=URL.createObjectURL(source);
        let worker, timer, port, frame;
        try {
            let ChatWorker=StartupWorker;
            if(attempt>1){
                // Retry inside a separate same-origin browsing context if the page worker fails.
                frame=document.createElement('iframe');
                frame.hidden=true;
                frame.setAttribute('aria-hidden','true');
                frame.title='7TV worker';
                document.body.appendChild(frame);
                ChatWorker=frame.contentWindow.Worker;
            }
            worker=new ChatWorker(url,{name:'7TV Chat',type:attempt===3?'module':'classic'});
            await new Promise((resolve,reject)=>{
                timer=setTimeout(()=>reject(Error('Startup timed out')),6000);
                worker.onerror=e=>reject(Error(e.message+' at line '+e.lineno));
                worker.onmessage=e=>{
                    if(e.data?.key!=='7TVSafariReady'||!e.ports[0]||port)return;
                    port=e.ports[0];
                    const ready=event=>{
                        if(event.data?.type!=='INIT')return;
                        port.removeEventListener('message',ready);
                        resolve();
                    };
                    port.addEventListener('message',ready);
                    port.start();
                };
            });
            Or={port,worker};
            na(port); ra(port);
            worker.onerror=e=>{marker.dataset.stage='Worker error '+e.message+' at line '+e.lineno};
            marker.dataset.stage='Worker connected'+(attempt>1?' (retry '+(attempt-1)+')':'');
            addEventListener('beforeunload',()=>ks('CLOSE',{}),{once:true});
        } catch(error) {
            port?.close(); worker?.terminate(); frame?.remove();
            marker.dataset.stage='Worker error '+error.message;
            if(attempt<3)await new Promise(resolve=>setTimeout(resolve,300*attempt));
            continue;
        } finally {
            clearTimeout(timer); URL.revokeObjectURL(url);
        }
        pe.emit('ready',{});
        return Or;
    }
}
