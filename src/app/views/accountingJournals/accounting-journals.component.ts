import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ISelectItem } from '@/shared/ISelectItem';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { AccountingJournalsService } from './accounting-journals.service';
@Component({ selector: 'app-accounting-journals', templateUrl: './accounting-journals.component.html', styleUrls: ['./accounting-journals.component.scss'], standalone: false })
export class AccountingJournalsComponent implements OnInit {
  loading=false; error=''; success=''; journals:any[]=[]; rules:any[]=[]; filters:any={}; journal:any=this.newJournal(); rule:any=this.newRule();
  organisationOptions:ISelectItem[]=[]; accountOptions:ISelectItem[]=[];
  constructor(private api:AccountingJournalsService,private lookup:LoggedInUserService,private router:Router){}
  get rulesMode(){return this.router.url.includes('posting-rules');}
  ngOnInit(){this.loadLookups();this.rulesMode?this.loadRules():this.load();}
  newJournal(){const today=new Date().toISOString().slice(0,10);return {OrganisationId:null,VoucherType:'JOURNAL',CurrencyCode:'INR',BaseCurrencyCode:'INR',ExchangeRate:1,TransactionDate:today,PostingDate:today,Lines:[{AccountHeadId:null,DebitAmount:0,CreditAmount:0},{AccountHeadId:null,DebitAmount:0,CreditAmount:0}]};}
  newRule(){return {VoucherType:'JOURNAL',DebitCreditIndicator:'DEBIT',AmountSource:'AMOUNT',EffectiveFrom:new Date().toISOString().slice(0,10),RecordStatus:'Active'};}
  get debit(){return this.journal.Lines.reduce((s:number,x:any)=>s+(+x.DebitAmount||0),0);} get credit(){return this.journal.Lines.reduce((s:number,x:any)=>s+(+x.CreditAmount||0),0);} get difference(){return this.debit-this.credit;}
  load(){this.loading=true;this.api.list(this.filters).subscribe({next:r=>{this.journals=r.data||[];this.loading=false;},error:e=>this.fail(e)});}
  loadRules(){this.loading=true;this.api.rules().subscribe({next:r=>{this.rules=r.data||[];this.loading=false;},error:e=>this.fail(e)});}
  edit(x:any){this.api.detail(x.Id).subscribe({next:r=>{this.journal=r.data;this.loadLookups(this.journal.OrganisationId);},error:e=>this.fail(e)});} addLine(){this.journal.Lines.push({AccountHeadId:null,DebitAmount:0,CreditAmount:0});} removeLine(i:number){if(this.journal.Lines.length>2)this.journal.Lines.splice(i,1);}
  save(){this.loading=true;this.api.saveDraft(this.journal).subscribe({next:r=>{this.journal=r.data;this.success='Draft saved.';this.loading=false;this.load();},error:e=>this.fail(e)});} post(){if(this.journal.Id)this.api.post(this.journal.Id).subscribe({next:r=>{this.journal=r.data;this.success='Journal posted.';this.load();},error:e=>this.fail(e)});} cancel(){if(this.journal.Id)this.api.cancel(this.journal.Id).subscribe({next:()=>{this.journal=this.newJournal();this.success='Draft cancelled.';this.load();},error:e=>this.fail(e)});}
  reverse(x:any){const reason=window.prompt('Reversal reason');if(reason)this.api.reverse(x.Id,new Date().toISOString().slice(0,10),reason).subscribe({next:()=>this.load(),error:e=>this.fail(e)});} editRule(x:any){this.rule={...x};} saveRule(){this.loading=true;this.api.saveRule(this.rule).subscribe({next:()=>{this.rule=this.newRule();this.success='Posting rule saved.';this.loadRules();},error:e=>this.fail(e)});} private loadLookups(selectedOrganisationId?:number){this.lookup.getOrganisationOptions(selectedOrganisationId||this.journal.OrganisationId||this.filters.organisationId).subscribe({next:options=>this.organisationOptions=options,error:()=>this.organisationOptions=[]});this.lookup.getEntityLookupOptions('journal-accounts').subscribe({next:options=>this.accountOptions=options,error:()=>this.accountOptions=[]});} private fail(e:any){this.loading=false;this.error=e?.error?.message||'The accounting request could not be completed.';}
}
