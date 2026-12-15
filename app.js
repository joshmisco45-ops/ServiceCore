const rules = [
  { pattern: /phish|ransomware|malware|hacked|suspicious|stolen/i, category: 'Security', priority: 'High', steps: ['Stop interacting with suspicious content.', 'Report to the security team immediately.', 'Follow your organization’s incident response policy.'] },
  { pattern: /wi.?fi|internet|network|vpn|connection/i, category: 'Network', priority: 'Medium', steps: ['Check whether other devices are affected.', 'Verify the network connection.', 'Run the network troubleshooter or escalate.'] },
  { pattern: /password|login|sign.in|locked|mfa/i, category: 'Account access', priority: 'Medium', steps: ['Verify the account name.', 'Use the approved password recovery process.', 'Escalate unresolved access issues.'] },
  { pattern: /printer|print|paper jam/i, category: 'Printer', priority: 'Low', steps: ['Check printer power and connection.', 'Check the print queue and paper supply.', 'Print a test page if authorized.'] },
  { pattern: /slow|freeze|crash|update|software/i, category: 'Software', priority: 'Medium', steps: ['Record error messages.', 'Save work and restart if appropriate.', 'Check approved updates and escalate if needed.'] }
];
function analyze(issue) {
  const match = rules.find(rule => rule.pattern.test(issue));
  const result = match || {category:'General support', priority:'Medium', steps:['Gather device details and error messages.', 'Determine how many users are affected.', 'Escalate for manual review.']};
  return {category:result.category, priority:/all users|company.wide|entire office|outage/i.test(issue) ? 'High' : result.priority, steps:result.steps};
}
let tickets = [];
try { const saved = JSON.parse(localStorage.getItem('misco-tickets') || '[]'); if(Array.isArray(saved)) tickets = saved; } catch {}
function save(){try{localStorage.setItem('misco-tickets',JSON.stringify(tickets));}catch{document.querySelector('#notice').textContent='Browser storage unavailable; tickets will not survive refresh.';}}
function element(tag, text, className){const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;}
function render(){
  document.querySelector('#open').textContent=tickets.filter(t=>!t.resolved).length;
  document.querySelector('#resolved').textContent=tickets.filter(t=>t.resolved).length;
  document.querySelector('#high').textContent=tickets.filter(t=>!t.resolved&&t.priority==='High').length;
  const list=document.querySelector('#tickets');list.replaceChildren();
  if(!tickets.length)list.append(element('p','No tickets yet. Submit a sample issue above.'));
  for(const ticket of tickets){
    const card=element('article','','ticket');
    card.append(element('h3',ticket.id+' · '+ticket.category),element('p',ticket.issue),element('p',ticket.priority+' priority · '+(ticket.resolved?'Resolved':'Open'),ticket.priority==='High'?'high':'meta'));
    const steps=element('ol','');for(const step of ticket.steps)steps.append(element('li',step));card.append(steps);
    const button=element('button',ticket.resolved?'Reopen ticket':'Mark resolved');button.addEventListener('click',()=>{ticket.resolved=!ticket.resolved;save();render();});card.append(button);list.append(card);
  }
}
document.querySelector('#request').addEventListener('submit',event=>{
  event.preventDefault();const field=document.querySelector('#issue');const issue=field.value.trim();if(!issue)return;
  tickets.unshift({id:'IT-'+String(Date.now()),issue,...analyze(issue),resolved:false});field.value='';document.querySelector('#notice').textContent='Ticket created.';save();render();
});
render();
