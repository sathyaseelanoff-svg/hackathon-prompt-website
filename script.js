const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

function calculateEMI() {
  const principal = Math.max(0, Number(document.getElementById('loanAmount').value));
  const annualRate = Math.max(0, Number(document.getElementById('interestRate').value));
  const years = Math.max(0, Number(document.getElementById('loanTenure').value));
  const months = Math.round(years * 12);
  if (!principal || !months || !Number.isFinite(principal + annualRate + years)) {
    document.getElementById('emiValue').textContent = '—';
    document.getElementById('emiBreakdown').textContent = 'Enter a valid loan amount and tenure.';
    return;
  }
  const monthlyRate = annualRate / 12 / 100;
  const emi = monthlyRate === 0 ? principal / months :
    principal * monthlyRate * Math.pow(1 + monthlyRate, months) /
    (Math.pow(1 + monthlyRate, months) - 1);
  const total = emi * months;
  const interest = total - principal;
  const money = value => new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:0}).format(value);
  document.getElementById('emiValue').textContent = money(emi);
  document.getElementById('emiBreakdown').textContent =
    `Total repayment: ${money(total)} · Estimated interest: ${money(interest)}`;
}
document.getElementById('calculateEmi').addEventListener('click', calculateEMI);
['loanAmount','interestRate','loanTenure'].forEach(id =>
  document.getElementById(id).addEventListener('input', calculateEMI)
);
calculateEMI();

document.getElementById('year').textContent = new Date().getFullYear();

function demoForm(formId, messageId, message) {
  document.getElementById(formId).addEventListener('submit', event => {
    event.preventDefault();
    document.getElementById(messageId).textContent = message +
      ' This is a frontend demo; connect a secure backend to store and process enquiries.';
    event.target.reset();
  });
}
demoForm('contactForm', 'contactMessage', 'Thanks! Your enquiry has been prepared.');
demoForm('sellForm', 'sellMessage', 'Thanks! Your vehicle enquiry has been prepared.');
