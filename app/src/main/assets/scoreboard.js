// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

import {roomCopy} from './roomtext.js';

function element(tag,value) {
  const node=document.createElement(tag);
  node.textContent=value;
  return node;
}

export function showNickname({content,button,text,book,rooms,onSave}) {
  const label=element('label',text.nickname);
  label.htmlFor='playerName';
  const input=document.createElement('input');
  input.id='playerName';input.type='text';input.autocomplete='nickname';
  input.value=book.active;
  const message=element('p',text.nicknameRules);
  message.id='nameMessage';message.setAttribute('aria-live','polite');
  input.setAttribute('aria-describedby',message.id);
  content.append(label,input,message);
  if(book.pending) {
    const {id,result}=book.pending;
    const room=rooms.find(r=>r.id===id);
    content.append(element('p',text.unsigned+' · '+roomCopy(room,document.documentElement.lang).title+' · '+result.points+' '+text.pts));
  }
  function submit(claim) {
    if(!book.select(input.value,claim)) {
      message.textContent=text.invalidName+' '+text.nicknameRules;
      input.setAttribute('aria-invalid','true');input.focus();return;
    }
    onSave();
  }
  if(book.pending)button(text.claim,()=>submit(true)).id='claimNickname';
  button(book.pending?text.useForFuture:text.saveName,()=>submit(false)).id='saveNickname';
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit(Boolean(book.pending));}});
  if(book.active)button(text.playGuest,()=>{book.active='';onSave();});
}

export function showScores({content,button,text,campaign,rooms,lang,onEdit}) {
  const {book}=campaign;
  button(text.nickname+' · '+(book.active||text.guest),onEdit);
  content.append(element('h3',text.leaderboard));
  const ranking=book.ranking();
  if(!ranking.length)content.append(element('p',text.noNamedScores));
  const list=document.createElement('ol');
  for(const player of ranking){
    const row=document.createElement('li');
    row.append(element('strong',player.name),element('b',player.total+' '+text.pts));
    list.append(row);
  }
  if(ranking.length)content.append(list);
  function details(results) {
    for(const r of rooms){
      const entry=results[r.id];
      if(!entry)continue;
      const row=document.createElement('article');row.className='score-entry';
      row.append(element('strong',roomCopy(r,lang).title),element('b',text.best+' '+entry.best.points+' '+text.pts),
        element('small',text.last+' '+entry.last.points+' '+text.pts+' · '+entry.last.distance.toFixed(2)+' '+text.tiles+' · '+entry.last.seconds.toFixed(2)+' s'));
      content.append(row);
    }
    if(!Object.keys(results).length)content.append(element('p',text.noScores));
  }
  const player=book.players.get(book.active.toLowerCase());
  if(player){content.append(element('h3',player.name));details(player.results);}
  content.append(element('h3',text.deviceScores+' · '+campaign.totalPoints+' '+text.pts));
  details(campaign.results);
}
