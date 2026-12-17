const screen = document.querySelector('#screen');
const toastEl = document.querySelector('#toast');
const KEY = 'soloplus.v1';
const emptyState = {grades:[],lessons:[],homework:[],lastSync:null,connection:'not-configured'};
let state = loadState();
let current = 'home';
function loadState(){try{return {...emptyState,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return {...emptyState}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function toast(message){toastEl.textContent=message;toastEl.classList.add('show');setTimeout(()=>toastEl.classList.remove('show'),2600)}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function card(title,body){return `<section class="card"><div class="item-title">${title}</div><div class="empty" style="margin-top:7px">${body}</div></section>`}
function section(title,action=''){return `<div class="section-head"><h2>${title}</h2>${action}</div>`}
function render(){
 document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.go===current));
 const last=state.lastSync?new Date(state.lastSync).toLocaleString('ru-RU'):'Ещё не выполнялась';
 const syncCard=`<section class="card sync-card"><div class="row"><b>Синхронизация</b><span class="pill">${state.connection==='connected'?'Подключено':'Не подключено'}</span></div><div class="status"><i class="dot"></i>${state.connection==='connected'?'Источник данных подключён':'Интеграция ГИС СОЛО не настроена'}</div><div class="muted">Последнее успешное обновление: ${esc(last)}</div><button class="primary" id="sync">↻ &nbsp;Синхронизировать</button><div class="muted">Синхронизация не будет отмечена успешной, пока не получены и не проверены реальные данные.</div></section>`;
 let html='';
 if(current==='home'){
  html=`<section class="hero"><div class="eyebrow">ТВОЙ ЭЛЕКТРОННЫЙ ДНЕВНИК</div><h1>Всё важное —<br>в одном месте.</h1><div class="muted">Оценки, уроки и задания без лишнего шума.</div></section>${syncCard}
  ${section('Последние оценки',`<button data-go="grades">Все оценки →</button>`)}
  ${state.grades.length?`<div class="list">${state.grades.slice(0,3).map(gradeRow).join('')}</div>`:card('Оценок пока нет','После подключения здесь появятся реальные оценки.')}
  ${section('Ближайшие уроки',`<button data-go="schedule">Расписание →</button>`)}
  ${state.lessons.length?`<div class="list">${state.lessons.slice(0,3).map(lessonRow).join('')}</div>`:card('Расписание пока пустое','Нет загруженных уроков.')}
  ${section('Домашние задания',`<button data-go="homework">Все задания →</button>`)}
  ${state.homework.length?`<div class="list">${state.homework.slice(0,3).map(homeworkRow).join('')}</div>`:card('Заданий пока нет','Здесь будут отображаться домашние задания.')}`;
 }else if(current==='grades'){
  html=section('Оценки')+(state.grades.length?`<div class="list">${state.grades.map(gradeRow).join('')}</div>`:card('Нет загруженных оценок','Мы не создаём демонстрационные оценки.'));
 }else if(current==='schedule'){
  html=section('Расписание')+(state.lessons.length?`<div class="list">${state.lessons.map(lessonRow).join('')}</div>`:card('Нет загруженных уроков','Расписание появится после подключения источника.'));
 }else if(current==='homework'){
  html=section('Домашние задания')+(state.homework.length?`<div class="list">${state.homework.map(homeworkRow).join('')}</div>`:card('Нет загруженных заданий','Здесь появятся реальные домашние задания.'));
 }else{
  html=`${section('Профиль')}${card('Аккаунт ГИС СОЛО','Пока не подключён. Вход будет реализован по согласованному оператором способу авторизации.')}${section('Настройки')}${card('SOLO+ · версия 0.1.0','Тёмная тема · Русский язык · Данные хранятся локально на устройстве.')}${syncCard}`;
 }
 screen.innerHTML=html;
 document.querySelector('#sync')?.addEventListener('click',()=>startSync());
 screen.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));
}
function gradeRow(x){return `<article class="card row"><div><div class="item-title">${esc(x.subject)}</div><div class="item-sub">${esc(x.date||'')}</div></div><div class="grade">${esc(x.value)}</div></article>`}
function lessonRow(x){return `<article class="card"><div class="item-title">${esc(x.startTime||'')} ${x.endTime?'— '+esc(x.endTime):''} · ${esc(x.subject)}</div><div class="item-sub">${esc(x.date||'')}${x.room?' · каб. '+esc(x.room):''}</div></article>`}
function homeworkRow(x){return `<article class="card"><div class="item-title">${esc(x.subject)}</div><div class="item-sub">${esc(x.description)}</div><div class="item-sub">Срок: ${esc(x.dueDate||'')}</div></article>`}
function navigate(page){current=page;render();window.scrollTo({top:0,behavior:'smooth'})}
async function startSync(){
 toast('Нет настроенного официального источника данных');
 // Intentionally no fake success and no invented endpoint. Adapter is supplied
 // by the operator's approved API/browser integration specification.
}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));
render();
