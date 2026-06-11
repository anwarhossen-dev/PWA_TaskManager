let cvContent = "";

function generateCV(){
  const name = document.getElementById("name").value;
  const position = document.getElementById("position").value;
  const address = document.getElementById("address").value;
  const phone = document.getElementById("phone").value;
  const email = document.getElementById("email").value;
  const linkedin = document.getElementById("linkedin").value;
  const github = document.getElementById("github").value;
  const summary = document.getElementById("summary").value;
  const skills = document.getElementById("skills").value.split(',').map(s=>s.trim()).filter(s=>s);
  const education = document.getElementById("education").value;
  const experience = document.getElementById("experience").value;
  const projects = document.getElementById("projects").value;
  const languages = document.getElementById("languages").value;

  cvContent = `<h2>${name} / ${name}</h2>
  <p><strong>Position / পদবী:</strong> ${position}</p>
  <p><strong>Address / ঠিকানা:</strong> ${address}</p>
  <p><strong>Phone / মোবাইল:</strong> ${phone}</p>
  <p><strong>Email / ইমেইল:</strong> ${email}</p>
  <p><strong>LinkedIn:</strong> ${linkedin}</p>
  <p><strong>GitHub:</strong> ${github}</p>

  <h3>Summary / সারাংশ</h3><p>${summary}</p>
  <h3>Skills / দক্ষতা</h3><ul>${skills.map(s=>`<li>${s}</li>`).join('')}</ul>
  <h3>Education / শিক্ষাগত যোগ্যতা</h3><p>${education.replace(/\n/g,'<br>')}</p>
  <h3>Experience / কর্ম অভিজ্ঞতা</h3><p>${experience.replace(/\n/g,'<br>')}</p>
  <h3>Projects / প্রজেক্ট</h3><p>${projects.replace(/\n/g,'<br>')}</p>
  <h3>Languages / ভাষা</h3><p>${languages}</p>`;

  document.getElementById("cvPreview").innerHTML = cvContent;
}

function downloadPDF(){
  if(!cvContent){ alert("Generate CV first / আগে সিভি তৈরি করুন"); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:'pt', format:'a4'});
  doc.html(document.getElementById("cvPreview"), {callback:function(pdf){pdf.save("CV.pdf");}, x:20, y:20, width:555});
}
