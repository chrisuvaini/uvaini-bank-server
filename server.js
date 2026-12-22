const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());
app.use((req,res,next)=>{res.header('Access-Control-Allow-Origin','*');res.header('Access-Control-Allow-Headers','Content-Type');res.header('Access-Control-Allow-Methods','POST,GET');if(req.method==='OPTIONS')return res.sendStatus(200);next();});

async function getToken(){
  const auth = Buffer.from(process.env.CONSUMER_KEY+":"+process.env.CONSUMER_SECRET).toString('base64');
  const r = await axios.get("https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",{headers:{Authorization:"Basic "+auth}});
  return r.data.access_token;
}
app.get('/',(req,res)=>res.send('Uvaini Bank Server Running'));
app.post('/stk', async (req,res)=>{
  try{
    const {phone,amount}=req.body;
    const token=await getToken();
    const timestamp=new Date().toISOString().replace(/[-T:.Z]/g,'').slice(0,14);
    const password=Buffer.from("174379"+process.env.PASSKEY+timestamp).toString('base64');
    const resp=await axios.post("https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",{
      BusinessShortCode:"174379",Password:password,Timestamp:timestamp,TransactionType:"CustomerPayBillOnline",Amount:amount,PartyA:phone,PartyB:"174379",PhoneNumber:phone,CallBackURL:"https://uvaini-bank-server.onrender.com/callback",AccountReference:"UvainiBank",TransactionDesc:"Deposit Uvaini Bank"
    },{headers:{Authorization:"Bearer "+token}});
    res.json(resp.data);
  }catch(e){res.status(500).json(e.response?.data||e.message);}
});
app.post('/callback',(req,res)=>{console.log(req.body);res.json({ok:true});});
const PORT=process.env.PORT||3000;
app.listen(PORT,()=>console.log("Running "+PORT));
