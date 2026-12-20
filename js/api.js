'use strict';
/* FreeProject BusBooking API adapter and isolated demo backend. */
window.RouteAPI = (() => {
  const BASE = 'https://projectapi.gerasim.in/api/BusBooking';
  const storage = {
    get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  };
  const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
  const day = offset => { const d=new Date();d.setDate(d.getDate()+offset); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
  let mode = storage.get('routego-mode','live') === 'demo' ? 'demo':'live';
  let base = storage.get('routego-base',BASE);
  const demoKey='routego-demo-v2';
  function seed() {
    const locations=[['Colombo Fort','CMB'],['Kandy','KDY'],['Galle','GAL'],['Matara','MTR'],['Badulla','BDL'],['Makumbura','MKB']].map((a,i)=>({locationId:i+1,locationName:a[0],code:a[1]}));
    const vendors=[{vendorId:1,vendorName:'Lanka Metro Coaches',contactNo:'0771234567',emailId:'metro@example.test'},{vendorId:2,vendorName:'Highland Express',contactNo:'0711234567',emailId:'highland@example.test'}];
    const routes=[[2,1,'Highland Morning Express','NC-1024',2,950,32,'07:00','10:15'],[2,1,'CityLink AC','NB-4521',1,1150,40,'09:30','12:45'],[1,2,'Hill Country Express','NC-2301',2,1100,36,'08:00','11:20'],[1,3,'Southern Coastal Express','ND-7701',1,1350,40,'08:30','11:00'],[6,4,'Southern Highway Express','ND-5502',1,1450,32,'10:00','12:15'],[2,5,'Udarata Express','NC-8800',2,850,32,'07:30','11:30']];
    const schedules=Array.from({length:7},(_,i)=>routes.map((r,j)=>({scheduleId:i*routes.length+j+1,fromLocation:r[0],toLocation:r[1],busName:r[2],busVehicleNo:r[3],vendorId:r[4],price:r[5],totalSeats:r[6],scheduleDate:day(i)+'T00:00:00',departureTime:day(i)+'T'+r[7]+':00',arrivalTime:day(i)+'T'+r[8]+':00'}))).flat();
    return {locations,vendors,schedules,users:[{userId:1,userName:'customer',password:'demo123',fullName:'Demo Customer',emailId:'customer@example.test',role:'Customer'},{userId:2,userName:'admin',password:'demo123',fullName:'Demo Admin',emailId:'admin@example.test',role:'Admin'},{userId:3,userName:'vendor',password:'demo123',fullName:'Demo Operator',emailId:'operator@example.test',role:'Vendor',vendorId:2}],bookings:[],addresses:[]};
  }
  function db(){return storage.get(demoKey,null)||seed();}
  function save(d){storage.set(demoKey,d);}
  function nextId(list,key){return Math.max(0,...list.map(x=>Number(x[key])||0))+1;}
  function assert(ok,msg){if(!ok)throw Error(msg);}
  function demo(endpoint,query={},method='GET',body={}) {
    const d=db(), id=Number(query.id),vendorId=Number(query.vendorId),byId=(a,key,v)=>a.find(x=>Number(x[key])===Number(v));
    const booked=sid=>d.bookings.filter(b=>b.scheduleId===Number(sid)).flatMap(b=>b.BusBookingPassengers.map(p=>p.seatNo));
    const enrich=s=>({...s,fromLocationName:byId(d.locations,'locationId',s.fromLocation)?.locationName,toLocationName:byId(d.locations,'locationId',s.toLocation)?.locationName,vendorName:byId(d.vendors,'vendorId',s.vendorId)?.vendorName,availableSeats:s.totalSeats-booked(s.scheduleId).length});
    const crud=(list,key)=>{if(method==='POST'){const rec={...body,[key]:nextId(list,key)};list.push(rec);save(d);return rec;}if(method==='PUT'){const rec=byId(list,key,id);assert(rec,'Record not found.');Object.assign(rec,body,{[key]:id});save(d);return rec;}const i=list.findIndex(x=>x[key]===id);assert(i>=0,'Record not found.');list.splice(i,1);save(d);return {success:true};};
    switch(endpoint){
      case 'GetBusLocations':return d.locations;
      case 'GetBusVendors':return d.vendors;
      case 'GetBusLocationById':return byId(d.locations,'locationId',id);
      case 'GetBusVendorsById':return byId(d.vendors,'vendorId',id);
      case 'GetBusSchedules':return d.schedules.filter(s=>s.vendorId===vendorId).map(enrich);
      case 'searchBus':return d.schedules.filter(s=>s.fromLocation===Number(query.fromLocation)&&s.toLocation===Number(query.toLocation)&&s.scheduleDate.slice(0,10)===query.travelDate).map(enrich);
      case 'GetBusScheduleById':return byId(d.schedules,'scheduleId',id);
      case 'getBookedSeats':return booked(query.shceduleId);
      case 'login':{const u=d.users.find(x=>x.userName===body.userName&&x.password===body.password);assert(u,'Invalid username or password.');const {password,...user}=u;return user;}
      case 'AddNewUser':{assert(!d.users.some(u=>u.userName===body.userName),'Username already exists.');const u={...body,userId:nextId(d.users,'userId'),role:'Customer'};d.users.push(u);save(d);return {userId:u.userId};}
      case 'PostBusBooking':{const s=byId(d.schedules,'scheduleId',body.scheduleId);assert(s,'Schedule not found.');assert(byId(d.users,'userId',body.custId),'Sign in first.');assert(s.scheduleDate.slice(0,10)>=today(),'Travel date has passed.');const passengers=body.BusBookingPassengers, used=new Set(booked(s.scheduleId));assert(Array.isArray(passengers)&&passengers.length,'Select at least one seat.');for(const p of passengers){assert(p.seatNo>0&&p.seatNo<=s.totalSeats&&!used.has(p.seatNo),'A selected seat is no longer available.');used.add(p.seatNo);}const b={...body,bookingId:nextId(d.bookings,'bookingId')};d.bookings.push(b);save(d);return b;}
      case 'GetBusBooking':{const b=byId(d.bookings,'bookingId',id);assert(b,'Booking not found.');return b;}
      case 'GetAllBusBookings':return d.bookings.filter(b=>byId(d.schedules,'scheduleId',b.scheduleId)?.vendorId===vendorId).map(b=>({...b,...{busName:byId(d.schedules,'scheduleId',b.scheduleId)?.busName,customerName:byId(d.users,'userId',b.custId)?.fullName}}));
      case 'DeleteBusBooking':return crud(d.bookings,'bookingId');
      case 'PostBusVendor':case 'PutBusVendors':case 'DeleteBusVendor':if(method==='DELETE')assert(!d.schedules.some(s=>s.vendorId===id),'Delete associated schedules first.');return crud(d.vendors,'vendorId');
      case 'PostBusLocation':case 'PutBusLocation':case 'DeleteBusLocation':if(method==='DELETE')assert(!d.schedules.some(s=>s.fromLocation===id||s.toLocation===id),'Location has associated schedules.');return crud(d.locations,'locationId');
      case 'PostBusSchedule':case 'PutBusSchedule':case 'DeleteBusSchedule':if(method==='DELETE')assert(!d.bookings.some(b=>b.scheduleId===id),'Cancel associated bookings first.');return crud(d.schedules,'scheduleId');
      case 'getAddressByLocationId':return d.addresses.filter(a=>a.locationId===Number(query.locationid));
      case 'PostBusLocationAddress':return crud(d.addresses,'locationPointId');
      default:throw Error('Demo endpoint not implemented: '+endpoint);
    }
  }
  function unpack(data){if(data&&typeof data==='object'&&!Array.isArray(data)&&typeof data.result==='boolean'){if(!data.result)throw Error(data.message||'API rejected the request.');return data.data??data.message??true;}return data;}
  async function request(endpoint,query={},method='GET',body){
    if(mode==='demo')return demo(endpoint,query,method,body);
    const url=new URL(base.replace(/\/$/,'')+'/'+endpoint);
    for(const [k,v] of Object.entries(query)){if(v!==undefined&&v!==null)url.searchParams.set(k,String(v));}
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);
    try{
      const res=await fetch(url,{method,headers:body?{'Content-Type':'application/json','Accept':'application/json'}:{'Accept':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:controller.signal});
      const raw=await res.text();let parsed;try{parsed=raw?JSON.parse(raw):null;}catch{parsed=raw;}
      if(!res.ok)throw Error('API HTTP '+res.status+(typeof parsed==='string'&&parsed.length<200&&parsed?': '+parsed:''));
      return unpack(parsed);
    }catch(e){if(e.name==='AbortError')throw Error('API request timed out. Try again.');if(e instanceof TypeError)throw Error('Cannot reach the API. Check connection, CORS or the API URL.');throw e;}finally{clearTimeout(timer);}
  }
  return {request,storage,today,day,get mode(){return mode;},setMode(m){mode=m;storage.set('routego-mode',m);},get base(){return base;},setBase(url){const u=new URL(url);if(!['http:','https:'].includes(u.protocol))throw Error('Enter an HTTP or HTTPS API URL.');base=u.href.replace(/\/$/,'');storage.set('routego-base',base);},BASE,resetDemo(){localStorage.removeItem(demoKey);},unpack};
})();
