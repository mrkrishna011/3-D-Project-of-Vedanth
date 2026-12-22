// The academy guide shares the same content in the tour and the lightweight site.
;(() => {
  'use strict'
  const academy = window.vedanth
  const preferences = () => window.prefs || {}
  const two = n => String(n).padStart(2,'0')
  const eyebrow = label => `<span class="vi-kicker">${label}</span>`
  const lead = (label, title, text = '') => `${eyebrow(label)}<h2>${title}</h2>${text ? `<p class="vi-lead">${text}</p>` : ''}`
  const image = (name, alt) => `<img class="vi-image" src="assets/${name}.webp" alt="${alt}" loading="lazy">`
  const page = (id, text, style = '') => `<button type="button" class="vi-btn ${style}" data-page="${id}">${text}</button>`
  const tour = (id, text = 'Explore in 3D') => `<button type="button" class="vi-btn vi-action" data-tour="${id}">${text}<span aria-hidden="true">↗</span></button>`
  const link = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
  const actions = (...args) => `<div class="vi-actions">${args.join('')}</div>`
  const list = items => `<div class="vi-list">${items.map(([title,text],i) => `<div><span>${two(i+1)}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('')}</div>`
  const details = (items, group) => `<div class="vi-details">${items.map(([title,text]) => `<details name="${group}"><summary>${title}</summary><div>${text}</div></details>`).join('')}</div>`
  const directory = items => `<nav aria-label="Academy guide" class="vi-dir">${items.map(([id,text])=>page(id, text+'<span aria-hidden="true">→</span>')).join('')}</nav>`
  const call = campus => `<a href="tel:${academy[campus].replace(/ /g,'')}">${academy[campus]}</a>`
  const contact = () => `<div class="vi-contacts"><div>${eyebrow('Boys’ campus')}${call('boys')}</div><div>${eyebrow('Girls’ campus')}${call('girls')}</div><div>${eyebrow('Admissions')}<a href="mailto:${academy.email}">${academy.email}</a></div></div>`
  const visit = () => actions(page('apply','Apply now','vi-main'),page('visit','Book a campus visit'))
  const subtitle = 'Class 11 &amp; 12' + (academy.academicYear ? ' · ' + academy.academicYear : '')
  const chairman = `<blockquote>“When you educate one person you can change a life, when you educate many you can change the world. My advice to students: never close the eyes, the mind, the heart, the fists or the book.”<cite>Y. Rajender Reddy<br>Chairman, Vedanth IIT &amp; NEET Academy</cite></blockquote>`
  const method = [
    ['One timetable','Teachers pair the Intermediate board syllabus with entrance practice, so students can prepare for both on campus.'],
    ['Visualising concepts','Interactive boards and 3D simulations help students see a trajectory or explore a cell before they work through a question.'],
    ['Individual mentoring','Junior and senior mentors help each student resolve doubts, plan revision and connect subject choices to future study.'],
    ['Practical learning','Students apply concepts in science labs and use the digital library for independent research.'],
    ['Skills beyond grades','Group projects and team activities give students practice in communication and leadership.'],
    ['A link with home','Parents receive a weekly performance update and a monthly report.']
  ]
  const schedule = () => `<h3>Monday to Saturday</h3><dl class="vi-schedule">${[
    ['5:30 AM','Wake up'],['7:00 – 7:30 AM','Breakfast'],['7:30 AM – 1:00 PM','Teaching classes'],
    ['1:00 – 2:00 PM','Lunch'],['2:00 – 5:30 PM','Working session with senior faculty'],
    ['5:30 – 6:30 PM','Snacks and sports'],['7:00 – 8:00 PM','Dinner'],
    ['8:00 – 10:00 PM','Working session with associate faculty'],['Sunday','Revision and examinations']
  ].map(([time,event])=>`<dt>${time}</dt><dd>${event}</dd>`).join('')}</dl>`
  const steps = [
    ['Registration','Provide the student’s details and choose MPC with IIT-JEE or BiPC with NEET.'],
    ['Assessment test','A short assessment helps faculty understand the student’s starting point.'],
    ['Counselling and admission','Meet the mentors, discuss the assessment and choose the boys’ or girls’ residential campus to complete admission.']
  ]
  const courses = {
    mpc:{
      name:'MPC with IIT-JEE', goal:'JEE Main &amp; Advanced', subjects:'Mathematics, Physics and Chemistry',
      intro:'For students who enjoy working through a problem in several ways and want to study engineering.',
      practice:'Students derive concepts from first principles, practise numerical problems and work through previous years’ questions. Calculus and algebra meet applications in Physics and Chemistry.',
      tests:'Chapter tests, the All India Test Series and timed JEE mocks help students track accuracy and speed. Revision batches revisit difficult concepts.',
      pathway:'B.Tech programmes at IITs, NITs, IIITs and other engineering colleges are among the routes students can explore.',
      question:'How do the two JEE papers fit into board preparation?',
      answer:'Students learn the chapter once, then practise board-style answers, JEE Main questions and more involved JEE Advanced problems in the same timetable.'
    },
    bipc:{
      name:'BiPC with NEET', goal:'NEET UG', subjects:'Biology, Physics and Chemistry',
      intro:'For students interested in living systems, medicine and the health sciences.',
      practice:'Students begin Botany and Zoology with NCERT chapters and diagrams. Biology labs and anatomy sessions connect textbook structures to their functions.',
      tests:'Daily practice tests, previous years’ questions and NEET mocks with OMR sheets train recall and pacing. Teachers use errors to plan follow-up revision.',
      pathway:'Possible directions include MBBS, BDS, pharmacy, veterinary science and allied health. Entry routes differ by course.',
      question:'What does NCERT-first Biology look like?',
      answer:'Students read a section closely, label the diagrams from memory, test their understanding in the lab and then practise multiple-choice questions.'
    }
  }
  const sharedFAQ = [
    ['Do students need additional tuition?', 'Board lessons, entrance practice, revision and doubt-clearing sessions share a single two-year timetable. The programme is designed to cover both on campus.'],
    ['How do parents follow progress?', 'Junior and senior mentors counsel students individually. Parents receive weekly updates and a monthly performance report.'],
    ['Are the residential campuses separate?', 'Yes. Boys and girls live and study on separate campuses with equivalent academic and sports facilities. Both have air-conditioned hostels and dining halls.'],
    ['What does a typical day look like?',schedule()],
    ['How can we visit?',`Call ${call('boys')} or ${call('girls')} to arrange an appointment near ORR Exit 13, Raviryala, Kongara Kalan. ${actions(page('visit','Request a visit'))}`]
  ]
  const choose = (type, items) => `<div class="vi-choose" role="group" aria-label="Choose a ${type}">${items.map(([id,label])=>`<button type="button" data-choice="${type}" value="${id}" aria-pressed="${preferences()[type]===id}">${label}</button>`).join('')}</div>`
  const coursePage = id => {
    const c = courses[id]
    return `${lead(subtitle+' · Two years',c.name,c.intro)}
      <div class="vi-hero">${image(id==='mpc'?'Smart classroom':'labs-library',id==='mpc'?'Interactive teaching board and classroom seating':'Students working in a science lab')}
      <div>${eyebrow('Entrance focus')}<h3>${c.goal}</h3><p>${c.subjects}</p>${tour(id,'Enter classroom')}</div></div>
      ${list([['Inside the classroom', c.practice],['Tests and revision',c.tests],['Personal mentoring',method[2][1]],['Where this can lead',c.pathway]])}
      <h3>Programme questions</h3>${details([[c.question,c.answer], ...sharedFAQ.slice(0,3)],'programme')}
      ${actions(page('apply','Enquire about '+(id==='mpc'?'MPC':'BiPC'),'vi-main'),page('programmes','Compare programmes'),page('career','Career guidance'))}`
  }
  const facilities = [
    ['hostel','campus-boys-girls','Fully residential campus','Students live and study on separate boys’ and girls’ campuses with air-conditioned hostels and supervised study.','Students walking on a landscaped path'],
    ['dining','dining-hall','Air-conditioned dining hall','Students share meals in a comfortable dining space between classes and study sessions.','Seating and serving counter in the dining hall'],
    ['mpc','Smart classroom','Smart classrooms','Teachers use interactive boards and 3D simulations to illustrate abstract concepts.','Classroom with a digital board and rows of desks'],
    ['labs','labs-library','Labs and library','Science and computer labs support practical work. The library offers reference books and digital resources.','Laboratory workstations and reference shelves'],
    ['walk','uniform','College dress code','The navy blazer and embroidered emblem give students a shared identity on campus.','Vedanth navy blazer with a gold emblem'],
    ['sports','sports','Sports and athletics','A daily break for sports gives students time to recharge and practise teamwork. The virtual games are illustrative.','Sports equipment on grass']
  ]
  const articles = [
    ['Admissions','How admission works at Vedanth',`<p>Families can visit the campus before they register. Ask a mentor which programme fits the student’s interests, then follow these three steps.</p>${list(steps)}${visit()}`],
    ['IIT-JEE','Preparing for JEE alongside the boards',`<p>Start with the board chapter. Write out the reasoning behind a formula and then solve a familiar example. Try the same idea in a JEE question where the unknown has changed.</p><p>At Vedanth, chapter tests come first. Timed mocks and the All India Test Series follow. Bring the questions that slowed you down to a doubt-clearing session, then try them again during revision.</p>${page('mpc','Explore MPC')}`],
    ['NEET','Why NCERT comes first',`<p>Begin a Biology topic with the NCERT text. Study one diagram, close the book and sketch the labels from memory. Explain how each structure helps the process work.</p><p>After a lab or anatomy session, return to the diagram and add what you observed. Practise previous questions on an OMR sheet and check each mistake against the chapter.</p>${page('bipc','Explore BiPC')}`],
    ['Study tips','What to do after a weekly test',`<p>Sort each lost mark into one of three groups. A gap in understanding calls for another explanation. A calculation slip calls for slower practice. Running out of time calls for a short timed set.</p><p>Keep a record of the question and the reason for the error. Repeat the question without looking at the solution and check it again during Sunday revision.</p>${page('mentoring','Open the mentoring notebook')}`],
    ['Campus life','A day on a residential campus',`<p>The morning belongs to lessons. After lunch, students work with senior faculty on the day’s material. Snacks and sports give them a break before dinner, followed by guided evening practice.</p>${schedule()}${page('life','Campus facilities')}`],
    ['For parents','MPC or BiPC after Class 10?',`<p>Ask your child to describe a lesson they kept thinking about after class. Was it a mathematical puzzle, a physical experiment or a question about the way a living system works?</p><p>Both streams include Physics and Chemistry. Consider how your child feels about studying Mathematics or Biology every day. Compare that preference with the subjects required by the courses they want to pursue.</p>${page('programmes','Compare programmes')}`]
  ]
  const career = `<p>Start with subjects you enjoy and the work you would like to try. Shortlist two or three courses, then check their subject requirements, assessments, costs and practical training.</p>
    ${list([['Engineering and technology',courses.mpc.pathway],['Medicine and health sciences',courses.bipc.pathway],['Other options after Class 10','Explore MEC, commerce or humanities for interests in finance, business, design, law or social sciences. Diplomas, ITI courses and vocational training offer practical routes into skilled work.']])}
    <h3>Check before choosing</h3><p>Eligibility and counselling rules can change. Check the current notices for the course and year you intend to join. A stream choice alone does not guarantee admission.</p>
    ${actions(link('https://jeemain.nta.nic.in/','JEE Main'), link('https://jeeadv.ac.in/','JEE Advanced'),link('https://neet.nta.nic.in/','NEET UG'),link('https://mycareeradvisor.ncert.gov.in/','NCERT career guide'))}`
  const slides = [
    ['Chairman’s message', chairman],
    ['Our vision','<p>Vedanth aims to develop confident students who practise integrity, welcome questions and learn through collaboration.</p>'],
    ['MPC with IIT-JEE',`<p>${courses.mpc.practice}</p><p>${courses.mpc.tests}</p>`],
    ['BiPC with NEET',`<p>${courses.bipc.practice}</p><p>${courses.bipc.tests}</p>`],
    ['Teaching at Vedanth',`<p>${method[0][1]}</p><p>${method[1][1]}</p>`],
    ['Student development',`<p>${method[2][1]}</p><p>${method[4][1]}</p>`],
    ['Parent orientation', `<p>${method[5][1]} Parents can ask a mentor which chapters need more revision and how their child is settling into the residential routine.</p>`]
  ]
  const slide = i => `<div class="vi-slide" aria-live="polite">${eyebrow('Vedanth · '+two(i+1)+' / '+two(slides.length))}<h2>${slides[i][0]}</h2>${slides[i][1]}</div>`

  function content(id) {
    const parent = preferences().mode==='parent'
    const programme = preferences().programme==='bipc'?'bipc':'mpc'
    switch (id) {
      case 'home': return `${lead('Kongara Kalan · Hyderabad', academy.name, 'Two years of Intermediate classes and entrance preparation on separate residential campuses for boys and girls.')}
        ${image('campus-building','Vedanth academic building and landscaped entrance')}
        ${actions(page('programmes','Compare programmes','vi-main'),page('apply','Apply now'),tour('gate','Virtual campus tour'))}
        ${directory([['about','About Vedanth'],['life','Campus life'],['admissions','Admissions'],['career','Career guidance'],['blog','Blog'],['faq','FAQs'],['hostel','Daily timetable'],['contact','Contact']])}${contact()}`
      case 'about': return `${lead('Founded in 2026 · Kongara Kalan','Where perfection meets excellence','Vedanth IIT & NEET Academy is a residential Intermediate college in Hyderabad. Students prepare for the boards alongside IIT-JEE or NEET in Classes 11 and 12.')}
        ${image('campus-building','Vedanth academic building in Kongara Kalan')}
        <h3>Our purpose</h3><p>We want students to leave college confident in their own judgement and ready to work with others. Our mission combines academic preparation with individual mentoring, practical work, career guidance and leadership opportunities.</p>
        ${list([['Integrity','Take responsibility for your work and report your results honestly.'],['Open-mindedness','Ask questions, listen to a different approach and test your assumptions.'],['Collaboration','Share ideas and solve problems together in class and in group projects.']])}
        ${chairman}${actions(page('mentoring','How we teach'), page('programmes','Our programmes'))}`
      case 'reception': return `${lead('Reception · Academic building','Welcome to Vedanth',parent?'Find out how we support students, keep parents informed and plan a campus visit.':'Choose a programme to explore its classroom and teaching demonstrations.')}
        ${choose('programme',[['mpc','MPC · IIT-JEE'],['bipc','BiPC · NEET']])}
        ${actions(tour(programme,'Enter selected classroom'),page('programmes','Compare programmes'))}
        ${directory([['about','About Vedanth'],['seminar','Chairman’s message'],['mentoring','Teaching and mentoring'],['admissions','Admissions process'],['visit','Book a campus visit'],['contact','Contact us']])}`
      case 'programmes': return `${lead(subtitle+' · Two years','Choose your pathway','Both programmes include Physics and Chemistry. The choice between Mathematics and Biology shapes the entrance exam you prepare for.')}
        <div class="vi-compare">${Object.entries(courses).map(([key,c])=>`<div>${eyebrow(c.goal)}<h3>${c.name}</h3><p>${c.subjects}</p><p>${c.tests}</p><p>${c.pathway}</p>${page(key,'Explore '+(key==='mpc'?'MPC':'BiPC')+' →','vi-main')}</div>`).join('')}</div>
        <h3>What both programmes share</h3><p>Students combine board lessons with entrance practice and weekly tests. Junior and senior mentors meet students individually and keep parents informed.</p>
        ${actions(page('career','Career guidance'),page('faq','Common questions'),page('visit','Meet a mentor'))}`
      case 'mpc': case 'bipc': return coursePage(id)
      case 'life': return `${lead('Campus life','Beyond the classroom','The boys’ and girls’ campuses offer equivalent academic and sports facilities.')}
        ${facilities.map(([scene,file,title,desc,alt])=>`<article class="vi-facility">${image(file,alt)}<div><h3>${title}</h3><p>${desc}</p>${actions(tour(scene==='mpc'?programme:scene), scene==='labs'?tour('library','Visit library'):scene==='hostel'?page('hostel','Daily routine'):'')}</div></article>`).join('')}
        ${visit()}`
      case 'admissions': return `${lead('Class 11','How to join Vedanth','Start an admissions enquiry or arrange a visit before you register.')}${list(steps)}${visit()}${contact()}`
      case 'apply': case 'visit': return enquiryForm(id)
      case 'contact': return `${lead('Kongara Kalan · Hyderabad','Talk to our admissions team',academy.name+'<br>'+academy.address)}
        ${contact()}${actions(link(academy.whatsapp,'Chat on WhatsApp'),link(academy.map,'Map to nearby landmark'),link(academy.website,'www.vedanthedu.in'))}
        <p>The map shows PSR Sloka Convention. Call your preferred campus for directions to the entrance and to confirm an appointment.</p>${visit()}`
      case 'faq': return `${lead('FAQs','Questions families ask')}
        ${details([['Which stream should I choose?',articles[5][2]],[courses.mpc.question,courses.mpc.answer],[courses.bipc.question,courses.bipc.answer],...sharedFAQ,['How does admission work?',list(steps)]],'faq')}${visit()}`
      case 'career': return `${lead('Career guidance','Planning life after Class 10')}${career}${actions(page('programmes','Compare programmes'),page('contact','Talk to admissions'))}`
      case 'blog': return `${lead('Vedanth Academic Team','Guides for students and parents')}${details(articles.map(([category,title,body])=>[eyebrow(category)+title,body]),'articles')}`
      case 'library': return `${lead('Digital library','Every question deserves an answer.','Choose a reading from the collection.')}
        ${details([['Choosing MPC or BiPC',articles[5][2]],['Preparing for IIT-JEE',articles[1][2]],['Preparing for NEET',articles[2][2]],['Career opportunities after Intermediate',career],['Study planning',articles[3][2]],['Guidance for parents',slides[6][1]+articles[4][2]],['Career guidance after Class 10',career]].map(([t,b],i)=>[eyebrow('Book '+two(i+1))+t,b]),'books')}`
      case 'mentoring': return `${lead('Mentor’s notebook','Six commitments to every student','Senior faculty guide the afternoon working session. Associate faculty help students practise and resolve doubts in the evening.')}
        ${list(method)}<div class="vi-sample">${eyebrow('Illustrative report · Sample data')}<h3>Tracking one chapter</h3>
        <p>Choose a week to see how a mentor might use a practice test.</p>
        <label>Practice week <input type="range" min="1" max="4" step="1" value="1" data-week></label>
        <output aria-live="polite">Week 1 · 11 of 20 correct. Review the concept with a mentor.</output></div>${actions(page('hostel','See daily schedule'),page('visit','Meet a mentor'))}`
      case 'seminar': return `${eyebrow('Conceptual seminar hall · Podium')}
        <div data-presentation>${slide(0)}</div>
        <div class="vi-podium"><button type="button" class="vi-btn" data-delta="-1" aria-label="Previous slide" disabled>←</button>
        <select aria-label="Presentation topic" data-topic>${slides.map(([t],n)=>`<option value="${n}">${t}</option>`).join('')}</select>
        <button type="button" class="vi-btn" data-delta="1" aria-label="Next slide">→</button></div>
        ${actions(tour('hostel','Continue to residences'),page('programmes','Programmes'))}`
      case 'hostel': return `${lead('Illustrative residential interior','Living on campus','Boys and girls live and study on separate campuses. Both have air-conditioned hostels, dining facilities and supervised study. The tour uses one conceptual design for both.')}
        ${choose('campus',[['boys','Boys’ campus'],['girls','Girls’ campus']])}
        <p data-campus-contact>${preferences().campus==='girls'?'Girls’ campus · '+call('girls'):'Boys’ campus · '+call('boys')}</p>
        ${schedule()}${actions(tour('hostel','View selected residence'),page('visit','Arrange a visit'))}`
      case 'dining': return `${lead('Dining hall','Comfort beyond the classroom','Students eat together in an air-conditioned dining hall, with regular breaks built into the study day.')}${image('dining-hall','Booth seating, pendant lights and serving area')}
        ${list([['Breakfast · 7:00 – 7:30 AM','Before the morning classes.'],['Lunch · 1:00 – 2:00 PM','Between lessons and the senior faculty session.'],['Dinner · 7:00 – 8:00 PM','After sports and before evening study.']])}${page('hostel','Full residential timetable')}`
      default: return content('home')
    }
  }

  const today = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0,10)
  const options = (items, selected) => items.map(([key,label])=>`<option value="${key}" ${key===selected?'selected':''}>${label}</option>`).join('')
  function enquiryForm(id) {
    const book = id==='visit'
    const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
    return `${lead('Class 11 · Admissions',book?'Request a campus visit':'Start an admissions enquiry',book?'Choose a preferred date. Your appointment is confirmed only after the campus team contacts you.':'Tell us who is interested in joining. The admissions team can help with registration and the assessment.')}
      ${location.protocol==='file:' ? '<p class="vi-sample">This offline preview cannot send requests. To enquire or schedule a visit, use the campus phone numbers or email below.</p>'+contact() : local ? '<p class="vi-sample">Local preview. Use fictional details only. Enquiries are saved on this computer.</p>':''}
      <form class="vi-form" method="post" action="/api/enquiry">
        <label>Student name<input name="student" required maxlength="90" autocomplete="off"></label>
        <label>Parent or guardian name<input name="parent" required maxlength="90" autocomplete="name"></label>
        <label>Contact number<input type="tel" required name="phone" maxlength="24" autocomplete="tel" placeholder="+91 00000 00000"></label>
        <label>Email address<input type="email" required name="email" maxlength="254" autocomplete="email"></label>
        <label>Current class<select name="currentClass" required><option value="">Choose class</option>${options([['9','Class 9'],['10','Class 10'],['11','Class 11'],['12','Class 12'],['other','Other']])}</select></label>
        <label>Programme<select name="programme">${options([['unsure','Help me choose'],['mpc','MPC with IIT-JEE'],['bipc','BiPC with NEET']],preferences().programme)}</select></label>
        <label>Preferred campus<select name="campus">${options([['unsure','Undecided'],['boys','Boys’ campus'],['girls','Girls’ campus']],preferences().campus)}</select></label>
        <label>Campus visit<select name="visit">${options([['no','Enquiry only'],['yes','Request a visit']],book?'yes':'no')}</select></label>
        <label ${book?'':'hidden'}>Preferred visit date<input type="date" name="date" min="${today()}" ${book?'required':'disabled'}></label>
        <label class="vi-wide">Message (optional)<textarea name="message" rows="3" maxlength="1000"></textarea></label>
        <label class="vi-wide vi-consent"><input type="checkbox" name="consent" required>I am a parent, guardian or adult applicant. I agree to the use of these details to respond to this enquiry and arrange any requested visit.</label>
        <div class="vi-wide"><button type="submit" class="vi-btn vi-main" ${location.protocol==='file:'?'disabled':''}>Send request</button>
        <p role="status" aria-live="polite"></p></div>
      </form>${location.protocol==='file:'?'':contact()}`
  }
  function wireForm(form) {
    const fields = form.elements
    fields.visit.onchange = () => {
      const booked = fields.visit.value === 'yes'
      fields.date.required = booked
      fields.date.disabled = !booked
      fields.date.parentElement.hidden = !booked
    }
    const status = form.querySelector('[role="status"]')
    form.oninput = e => {e.target.setCustomValidity(''); status.textContent=''}
    form.onsubmit = async e => {
      e.preventDefault()
      const data = Object.fromEntries(new FormData(form))
      data.consent = fields.consent.checked
      for (const k of ['student','parent']) if (!/\p{L}/u.test(data[k])) fields[k].setCustomValidity('Enter a name containing letters.')
      if (!/^\+?[\d ()-]+$/.test(data.phone) || !/^\d{10,15}$/.test(data.phone.replace(/\D/g,''))) fields.phone.setCustomValidity('Enter a contact number with 10 to 15 digits.')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) fields.email.setCustomValidity('Enter your full email address.')
      if (!form.reportValidity()) return
      const submit = form.querySelector('button[type="submit"]')
      if (submit.disabled) return
      submit.disabled = true
      if(location.protocol==='file:'){
          status.textContent='Open the local preview with node server.js to save a test request, or call the academy directly.'
          submit.disabled=false
          return
        }
        status.textContent = 'Sending your request…'
      const abort = new AbortController()
      const timeout = setTimeout(()=>abort.abort(), 15000)
      try {
        const response = await fetch('/api/enquiry', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:abort.signal})
        if (!response.ok) {
          status.textContent = response.status===429 ? 'Please wait a minute before sending again.' : response.status===422 ? 'Check your contact details and visit date.' : 'We could not confirm receipt. Please contact the campus by phone or email.'
          return
        }
        const body = await response.json()
        if (body.ok!==true || !body.id) throw new Error()
        form.reset()
        fields.visit.onchange()
        form.replaceChildren(status)
        status.className = 'vi-wide vi-sample'
        status.tabIndex = -1
        status.textContent = body.local ? 'Preview saved on this computer only. The academy has not received a request.' : 'Your enquiry was received. '+(data.visit==='yes'?'Please wait for the team to confirm your visit. ':'')+'Reference '+body.id
        status.focus()
      } catch {
        status.textContent = 'We could not confirm receipt. Please call the campus or email admissions.'
      } finally {
        clearTimeout(timeout)
        submit.disabled = false
      }
    }
  }

  function remember(key, value) {
    if (!window.prefs) return
    window.prefs[key] = value
    window.applyPrefs?.()
  }
  window.info = (id, container) => {
    const root = document.createElement('section')
    root.className = 'vi-guide'
    const footer = id === 'home' ? '' : `<footer>${page('home','← Academy guide')}${id==='contact'?page('faq','FAQs'):page('contact','Contact admissions')}</footer>`
    root.innerHTML = content(id)+footer
    container.replaceChildren(root)
    const form = root.querySelector('form')
    if (form) wireForm(form)
    const topic = root.querySelector('[data-topic]')
    if (topic) topic.onchange = () => {
      const i = Number(topic.value)
      root.querySelector('[data-presentation]').innerHTML = slide(i)
      root.querySelector('[data-delta="-1"]').disabled = i===0
      root.querySelector('[data-delta="1"]').disabled = i===slides.length-1
    }
    const week = root.querySelector('[data-week]')
    if (week) week.oninput = () => {
      const notes = ['11 of 20 correct. Review the concept with a mentor.', '14 of 20 correct. Repeat the questions with calculation slips.', '13 of 20 correct. Try a shorter timed set.', '17 of 20 correct. Revisit the remaining errors on Sunday.']
      root.querySelector('output').textContent = 'Week '+week.value+' · '+notes[week.value-1]
    }
    root.addEventListener('click', event => {
      const button = event.target.closest('button')
      if (!button || button.disabled) return
      event.stopPropagation()
      const {page, tour, choice, delta} = button.dataset
      if (page) {
        if (id in courses && page==='apply') remember('programme',id)
        window.showPage(page)
      } else if (tour) {
        if (tour in courses) remember('programme',tour)
        window.goTour(tour)
      } else if (choice) {
        remember(choice,button.value)
        for (const b of button.parentElement.children) b.setAttribute('aria-pressed',String(b===button))
        if (choice==='programme') root.querySelector('[data-tour]').dataset.tour = button.value
        if (choice==='campus') root.querySelector('[data-campus-contact]').innerHTML = (button.value==='boys'?'Boys’':'Girls’')+' campus · '+call(button.value)
      } else if (delta) {
        topic.selectedIndex += Number(delta)
        topic.onchange()
      }
    })
  }
})()
