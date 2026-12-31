'use strict';
(function(){
 const form=document.querySelector('#rmc-booking');if(!form)return;
 const $=id=>document.getElementById(id), e=form.elements, video=$('selfie-video'), canvas=document.createElement('canvas');
 let stream=null,selfie=null,siteFile=null,prepared=null,cameraGeneration=0;
 const show=(id,yes)=>$(id).hidden=!yes;
 const status=msg=>$('booking-status').textContent=msg;
 const cameraStatus=msg=>$('camera-status').textContent=msg;
 function indiaNow(){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};}
 function sync(){const yes=e.pump.value==='Yes',slab=yes&&e.pumpType.value==='Slab',other=e.grade.value==='Other';show('pump-fields',yes);show('floor-row',slab);show('custom-grade-row',other);for(const name of ['pipeline','pumpType','pumpQty']){e[name].disabled=!yes;e[name].required=yes;if(!yes)e[name].value='';}e.floor.disabled=!slab;e.floor.required=slab;if(!slab)e.floor.value='';e.customGrade.disabled=!other;e.customGrade.required=other;if(!other)e.customGrade.value='';}
 function invalidate(){prepared=null;show('booking-review',false);status('');$('owner-chat').removeAttribute('href');}
 function phone(raw,mobile){let value=raw.replace(/[\s()-]/g,'');if(/^\+91\d{10}$/.test(value))value=value.slice(3);else if(/^91\d{10}$/.test(value))value=value.slice(2);return (mobile?/^[6-9]\d{9}$/:/^[1-9]\d{9}$/).test(value)?'+91'+value:'';}
 function stopCamera(){cameraGeneration++;if(stream){stream.getTracks().forEach(track=>track.stop());stream=null;}video.srcObject=null;show('selfie-video',false);show('camera-capture',false);show('camera-cancel',false);$('camera-open').disabled=false;$('camera-capture').disabled=true;}
 $('camera-open').addEventListener('click',async()=>{invalidate();cameraStatus('');if(!navigator.mediaDevices?.getUserMedia){cameraStatus('Camera access is unavailable in this browser. Open the secure website in a supported browser.');return;}
   stopCamera();const generation=cameraGeneration;$('camera-open').disabled=true;show('camera-cancel',true);cameraStatus('Allow camera access to take a selfie.');
   try{const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:960}}});if(generation!==cameraGeneration){next.getTracks().forEach(t=>t.stop());return;}stream=next;video.srcObject=stream;show('selfie-video',true);show('camera-capture',true);await video.play();if(generation!==cameraGeneration)return;$('camera-capture').disabled=false;cameraStatus('Position your face in the frame and take the selfie.');}
   catch(error){if(generation!==cameraGeneration)return;stopCamera();cameraStatus('Could not start the camera. Check browser camera permission and try again.');}
 });
 $('camera-cancel').addEventListener('click',()=>{stopCamera();cameraStatus(selfie?'Previous selfie retained.':'Camera closed. Please take a selfie before continuing.');});
 $('camera-capture').addEventListener('click',()=>{if(!stream||!video.videoWidth||!video.videoHeight){cameraStatus('Wait until the camera is ready.');return;}
  $('camera-capture').disabled=true;const ratio=Math.min(1,1200/Math.max(video.videoWidth,video.videoHeight));canvas.width=Math.round(video.videoWidth*ratio);canvas.height=Math.round(video.videoHeight*ratio);const ctx=canvas.getContext('2d');if(!ctx){cameraStatus('Could not capture the selfie. Try again.');stopCamera();return;}ctx.drawImage(video,0,0,canvas.width,canvas.height);stopCamera();const generation=cameraGeneration;$('camera-open').disabled=true;
  canvas.toBlob(blob=>{if(generation!==cameraGeneration)return;$('camera-open').disabled=false;if(!blob){cameraStatus('Could not capture the selfie. Try again.');return;}selfie=new File([blob],'selfie.jpg',{type:'image/jpeg'});$('selfie-preview').src=canvas.toDataURL('image/jpeg',.83);show('selfie-preview',true);$('camera-open').textContent='Retake selfie';cameraStatus('Selfie captured.');invalidate();},'image/jpeg',.83);
 });
 window.addEventListener('pagehide',stopCamera);
 e.sitePhoto.addEventListener('change',()=>{siteFile=null;show('site-preview',false);$('site-preview').removeAttribute('src');e.sitePhoto.setCustomValidity('');const f=e.sitePhoto.files[0];if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10*1024*1024||f.size===0){e.sitePhoto.setCustomValidity('Select a JPG, PNG or WebP image up to 10 MB.');e.sitePhoto.reportValidity();return;}const reader=new FileReader();reader.onload=()=>{if(e.sitePhoto.files[0]!==f)return;$('site-preview').onload=()=>{if(e.sitePhoto.files[0]!==f)return;siteFile=f;show('site-preview',true);};$('site-preview').onerror=()=>{if(e.sitePhoto.files[0]!==f)return;siteFile=null;e.sitePhoto.setCustomValidity('This photo could not be opened. Choose another image.');e.sitePhoto.reportValidity();};$('site-preview').src=reader.result;};reader.onerror=()=>{if(e.sitePhoto.files[0]!==f)return;e.sitePhoto.setCustomValidity('Could not read this photo. Choose it again.');e.sitePhoto.reportValidity();};reader.readAsDataURL(f);});
 form.addEventListener('input',event=>{if(event.target.setCustomValidity)event.target.setCustomValidity('');if(event.target===e.date)e.time.setCustomValidity('');if(event.target===e.quantity)e.pumpQty.setCustomValidity('');invalidate();});
 form.addEventListener('change',event=>{if(['grade','pump','pumpType'].includes(event.target.name))sync();if(event.target===e.gst)e.gst.value=e.gst.value.trim().toUpperCase();invalidate();});
 e.date.min=indiaNow().date;sync();$('booking-submit').disabled=false;
 const clean=name=>String(e[name].value||'').trim().replace(/\s+/g,' ');
 function reject(field,msg){field.setCustomValidity(msg);field.reportValidity();field.focus();return false;}
 function dateLabel(value){const [y,m,d]=value.split('-');return `${d}/${m}/${y}`;}
 function timeLabel(value){let[h,m]=value.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'} IST`;}
 function reference(){return 'NX-'+indiaNow().date.replace(/-/g,'')+'-'+Array.from(crypto.getRandomValues(new Uint8Array(4)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();}
 form.addEventListener('submit',event=>{
  event.preventDefault();invalidate();const now=indiaNow();e.date.min=now.date;
  if(!form.reportValidity())return;
  for(const name of ['customer','site','address',...(e.grade.value==='Other'?['customGrade']:[]),...(e.pump.value==='Yes'&&e.pumpType.value==='Slab'?['floor']:[])])if(!clean(name))return reject(e[name],'Please enter this required detail.');
  const mobile=phone(e.mobile.value,true),siteMobile=phone(e.siteMobile.value,false);if(!mobile)return reject(e.mobile,'Enter a valid 10-digit Indian mobile number.');if(!siteMobile)return reject(e.siteMobile,'Enter a valid 10-digit Indian contact number.');
  const gst=clean('gst').toUpperCase();if(gst&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gst))return reject(e.gst,'Enter a valid 15-character GSTIN, or leave it blank.');
  if(e.date.value<now.date)return reject(e.date,'Choose today or a future date.');if(e.date.value===now.date&&e.time.value<now.time)return reject(e.time,'Choose a time that has not passed.');
  if(e.pump.value==='Yes'&&Number(e.pumpQty.value)>Number(e.quantity.value))return reject(e.pumpQty,'Pumping quantity cannot exceed the ordered concrete quantity.');
  if(!selfie){cameraStatus('A fresh selfie is required. Open the camera and take a photo.');$('camera-open').focus();return status('Please capture your selfie before preparing the request.');}
  if(!siteFile){e.sitePhoto.focus();return status('Please select a valid site picture and wait for its preview.');}
  stopCamera();const ref=reference(),grade=e.grade.value==='Other'?clean('customGrade'):e.grade.value;
  const lines=['*NEXUUS INFRA RMC | SLOT BOOKING REQUEST*',`Reference: ${ref}`,'Status: Pending owner confirmation','','*Customer*',`Name: ${clean('customer')}`,`Mobile: ${mobile}`,`GSTIN: ${gst||'Not provided'}`,'','*Concrete & delivery*',`Grade: ${grade}`,`Quantity: ${e.quantity.value} m³`,`Site: ${clean('site')}`,`Delivery address: ${clean('address')}`,`Requested date: ${dateLabel(e.date.value)}`,`Requested slot: ${timeLabel(e.time.value)}`,`Site contact: ${siteMobile}`,'','*Pump requirement*',`Pump: ${e.pump.value}`];
  if(e.pump.value==='Yes'){lines.push(`Pipeline: ${e.pipeline.value} m`,`Pumping type: ${e.pumpType.value}`);if(e.pumpType.value==='Slab')lines.push(`Slab floor: ${clean('floor')}`);lines.push(`Pumping quantity: ${e.pumpQty.value} m³`);}
  lines.push('','Photos: ordering person selfie and site picture to be attached in this chat.','','Please confirm availability, delivery slot and applicable rates.');
  const message=lines.join('\n'),ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[siteFile.type];const files=[new File([selfie],ref+'-selfie.jpg',{type:'image/jpeg'}),new File([siteFile],ref+'-site.'+ext,{type:siteFile.type})];
  prepared={message,files};$('booking-message').textContent=message;$('owner-chat').href='https://wa.me/918669340309?text='+encodeURIComponent(message);$('share-status').textContent='';show('booking-review',true);let canShare=false;try{canShare=!!navigator.share&&!!navigator.canShare?.({files,text:message});}catch{}show('share-photos',canShare);$('review-title').focus();status('Booking request prepared. It has not been sent yet.');
 });
 $('share-photos').addEventListener('click',async()=>{if(!prepared)return;try{await navigator.share({text:prepared.message,files:prepared.files});$('share-status').textContent='Check WhatsApp and make sure the message and both photos are sent to Nexuus. A shared request is not a confirmed slot.';}catch(error){if(error.name!=='AbortError')$('share-status').textContent='File sharing is unavailable. Save both photos and open the owner’s WhatsApp chat.';}});
 function savePhoto(index){if(!prepared)return;const file=prepared.files[index];const url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
 $('save-selfie').addEventListener('click',()=>savePhoto(0));$('save-site').addEventListener('click',()=>savePhoto(1));
})();
