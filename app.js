const STORAGE_KEY="taif_library_books_v1";
const defaultBooks=[
 {id:"1",title:"الأمير الصغير",author:"أنطوان دو سانت إكزوبيري",category:"ثقافة",description:"حكاية أدبية شهيرة تحمل أفكاراً جميلة عن الصداقة والحياة والنظر إلى العالم بطريقة مختلفة.",cover:"",readUrl:"https://archive.org/",downloadUrl:"",views:128,created:1},
 {id:"2",title:"العادات الذرية",author:"جيمس كلير",category:"تطوير الذات",description:"كتاب عن بناء العادات الصغيرة وفهم الطريقة التي يمكن بها للتغييرات البسيطة أن تتراكم مع الوقت.",cover:"",readUrl:"",downloadUrl:"",views:96,created:2},
 {id:"3",title:"عالم صوفي",author:"جوستاين غاردر",category:"روايات",description:"رحلة روائية ممتعة للتعرف على تاريخ الفلسفة من خلال قصة شابة وأسئلة كبرى عن العالم.",cover:"",readUrl:"",downloadUrl:"",views:84,created:3},
 {id:"4",title:"مدخل إلى علم الحاسوب",author:"مكتبة طيف",category:"تقنية",description:"كتاب تعليمي تجريبي يمكن استبداله بكتابك الخاص من لوحة الإدارة.",cover:"",readUrl:"",downloadUrl:"",views:55,created:4}
];

let books=loadBooks();
let activeCategory="all";

function loadBooks(){
  try{
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved)?saved:defaultBooks;
  }catch(e){return defaultBooks}
}
function saveBooks(){localStorage.setItem(STORAGE_KEY,JSON.stringify(books))}
function esc(s=""){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function coverHTML(book,cls="cover"){
  if(book.cover) return `<div class="${cls}"><img src="${esc(book.cover)}" alt="غلاف ${esc(book.title)}" onerror="this.parentElement.innerHTML='<div class=&quot;fallback&quot;>ط</div>'"></div>`;
  return `<div class="${cls}"><div class="fallback">ط</div></div>`;
}
function categories(){
  return [...new Set(books.map(b=>b.category).filter(Boolean))].sort();
}
function renderCategories(){
  const row=document.getElementById("categories");
  row.innerHTML=`<button class="cat ${activeCategory==="all"?"active":""}" onclick="setCategory('all')">الكل</button>`+
    categories().map(c=>`<button class="cat ${activeCategory===c?"active":""}" onclick="setCategory('${esc(c)}')">${esc(c)}</button>`).join("");
  const select=document.getElementById("categoryFilter");
  const old=select.value;
  select.innerHTML=`<option value="all">كل التصنيفات</option>`+categories().map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
  select.value=categories().includes(old)?old:"all";
}
function renderBooks(){
  const q=document.getElementById("searchInput").value.trim().toLowerCase();
  const sort=document.getElementById("sortSelect").value;
  let list=books.filter(b=>{
    const text=`${b.title} ${b.author} ${b.category} ${b.description}`.toLowerCase();
    return (activeCategory==="all"||b.category===activeCategory)&&(!q||text.includes(q));
  });
  if(sort==="title") list.sort((a,b)=>a.title.localeCompare(b.title,"ar"));
  else if(sort==="popular") list.sort((a,b)=>(b.views||0)-(a.views||0));
  else list.sort((a,b)=>(b.created||0)-(a.created||0));
  document.getElementById("bookGrid").innerHTML=list.map(book=>`
    <article class="card">
      ${coverHTML(book)}
      <div class="card-body">
        <span class="tag">${esc(book.category)}</span>
        <h3>${esc(book.title)}</h3>
        <div class="author">بقلم ${esc(book.author)}</div>
        <p>${esc(book.description)}</p>
        <div class="card-buttons">
          <button class="read" onclick="openBook('${esc(book.id)}')">التفاصيل</button>
          ${book.readUrl?`<button onclick="window.open('${esc(book.readUrl)}','_blank','noopener')">قراءة</button>`:""}
          ${book.downloadUrl?`<button onclick="window.open('${esc(book.downloadUrl)}','_blank','noopener')">PDF</button>`:""}
        </div>
      </div>
    </article>`).join("");
  document.getElementById("emptyState").hidden=list.length!==0;
  document.getElementById("statBooks").textContent=books.length;
  document.getElementById("statCategories").textContent=categories().length;
}
function render(){
  renderCategories();
  renderBooks();
  document.getElementById("year").textContent=new Date().getFullYear();
}
function setCategory(c){activeCategory=c;document.getElementById("categoryFilter").value=c;renderCategories();renderBooks()}
function scrollToBooks(){document.getElementById("books").scrollIntoView({behavior:"smooth"})}
function showHome(){window.scrollTo({top:0,behavior:"smooth"})}
function openBook(id){
  const b=books.find(x=>x.id===id); if(!b)return;
  b.views=(b.views||0)+1; saveBooks();
  document.getElementById("bookDetails").innerHTML=`
    <div class="detail">
      ${coverHTML(b,"detail-cover")}
      <div>
        <span class="tag">${esc(b.category)}</span>
        <h2>${esc(b.title)}</h2>
        <div class="author">بقلم ${esc(b.author)}</div>
        <p class="desc">${esc(b.description)}</p>
        <div class="hero-actions">
          ${b.readUrl?`<button class="primary" onclick="window.open('${esc(b.readUrl)}','_blank','noopener')">فتح القراءة</button>`:""}
          ${b.downloadUrl?`<button class="secondary" onclick="window.open('${esc(b.downloadUrl)}','_blank','noopener')">تحميل PDF</button>`:""}
        </div>
        <small>عدد المشاهدات: ${b.views}</small>
      </div>
    </div>`;
  document.getElementById("bookModal").hidden=false;
}
function closeModal(id){document.getElementById(id).hidden=true}
function openAdmin(){document.getElementById("adminModal").hidden=false;renderAdmin()}
function resetForm(){
  document.getElementById("bookForm").reset();
  document.getElementById("editId").value="";
}
function renderAdmin(){
  document.getElementById("adminCount").textContent=`${books.length} كتاب`;
  document.getElementById("adminBooks").innerHTML=books.map(b=>`
    <div class="admin-item">
      <div><b>${esc(b.title)}</b><br><small>${esc(b.author)} — ${esc(b.category)}</small></div>
      <div class="admin-actions">
        <button onclick="editBook('${esc(b.id)}')">تعديل</button>
        <button onclick="deleteBook('${esc(b.id)}')" style="color:#a23b35">حذف</button>
      </div>
    </div>`).join("");
}
document.getElementById("bookForm").addEventListener("submit",e=>{
  e.preventDefault();
  const id=document.getElementById("editId").value;
  const data={
    id:id||Date.now().toString(),
    title:document.getElementById("title").value.trim(),
    author:document.getElementById("author").value.trim(),
    category:document.getElementById("category").value,
    cover:document.getElementById("cover").value.trim(),
    description:document.getElementById("description").value.trim(),
    readUrl:document.getElementById("readUrl").value.trim(),
    downloadUrl:document.getElementById("downloadUrl").value.trim(),
    views:id?(books.find(b=>b.id===id)?.views||0):0,
    created:id?(books.find(b=>b.id===id)?.created||Date.now()):Date.now()
  };
  if(id) books=books.map(b=>b.id===id?data:b); else books.push(data);
  saveBooks(); resetForm(); render(); renderAdmin();
  alert(id?"تم تعديل الكتاب بنجاح":"تم نشر الكتاب بنجاح");
});
function editBook(id){
  const b=books.find(x=>x.id===id);if(!b)return;
  document.getElementById("editId").value=b.id;
  document.getElementById("title").value=b.title;
  document.getElementById("author").value=b.author;
  document.getElementById("category").value=b.category;
  document.getElementById("cover").value=b.cover||"";
  document.getElementById("description").value=b.description;
  document.getElementById("readUrl").value=b.readUrl||"";
  document.getElementById("downloadUrl").value=b.downloadUrl||"";
  document.querySelector(".admin-modal").scrollTo({top:0,behavior:"smooth"});
}
function deleteBook(id){
  const b=books.find(x=>x.id===id);if(!b)return;
  if(confirm(`هل تريد حذف «${b.title}»؟`)){books=books.filter(x=>x.id!==id);saveBooks();render();renderAdmin()}
}
document.getElementById("searchInput").addEventListener("input",renderBooks);
document.getElementById("sortSelect").addEventListener("change",renderBooks);
document.getElementById("categoryFilter").addEventListener("change",e=>setCategory(e.target.value));
document.getElementById("themeBtn").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("taif_dark",document.body.classList.contains("dark")?"1":"0");
});
if(localStorage.getItem("taif_dark")==="1")document.body.classList.add("dark");
document.addEventListener("click",e=>{if(e.target.classList.contains("modal"))e.target.hidden=true});
render();
