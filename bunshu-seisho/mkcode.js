// コードだけのWordファイルを作る  使い方: node mkcode.js 入力 出力
const fs=require('fs');
const {Document,Packer,Paragraph,TextRun}=require('docx');
const code=fs.readFileSync(process.argv[2],'utf8').replace(/\r\n/g,'\n').replace(/\n+$/,'');
const run=t=>new TextRun({text:t,font:{ascii:'Consolas',eastAsia:'ＭＳ ゴシック',hAnsi:'Consolas'},size:12});
const doc=new Document({sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:720,bottom:720,left:720,right:720}}},
 children:code.split('\n').map(l=>new Paragraph({children:l?[run(l)]:[],spacing:{before:0,after:0,line:180}}))}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync(process.argv[3],b);console.log('ok',process.argv[3],b.length);});
