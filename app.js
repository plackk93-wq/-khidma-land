const qs = new URLSearchParams(location.search);
const preService = qs.get('service');
document.addEventListener('DOMContentLoaded', () => {
  const serviceSelect = document.querySelector('#service');
  if (serviceSelect && preService) serviceSelect.value = preService;

  const bookingForm = document.querySelector('#booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = Object.fromEntries(new FormData(bookingForm).entries());
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const out = document.querySelector('#result');
      if (res.ok) {
        out.textContent = 'تم إرسال طلبك بنجاح! سنقوم بالتواصل للتأكيد.';
        bookingForm.reset();
      } else {
        const data = await res.json().catch(()=>({}));
        out.textContent = 'تعذّر إرسال الطلب: ' + (data.error || res.status);
      }
    });
  }

  const adminLogin = document.querySelector('#admin-login');
  if (adminLogin) {
    adminLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pass = document.querySelector('#admin-pass').value;
      const res = await fetch('/api/bookings?admin=' + encodeURIComponent(pass));
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'فشل الدخول');
        return;
      }
      document.querySelector('#admin-area').style.display = 'block';
      const tbody = document.querySelector('#bookings-table tbody');
      tbody.innerHTML = '';
      data.rows.forEach((r) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${r.id}</td>
          <td>${r.name}</td>
          <td>${r.phone}</td>
          <td>${r.city}</td>
          <td>${r.service}</td>
          <td>${r.date}</td>
          <td>${r.time}</td>
          <td>${r.hours}</td>
          <td>${r.notes || ''}</td>
          <td>${r.status}</td>
          <td>
            <select data-id="${r.id}" class="statusSel">
              <option ${r.status==='new'?'selected':''}>new</option>
              <option ${r.status==='confirmed'?'selected':''}>confirmed</option>
              <option ${r.status==='done'?'selected':''}>done</option>
              <option ${r.status==='canceled'?'selected':''}>canceled</option>
            </select>
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('.statusSel').forEach((sel)=>{
        sel.addEventListener('change', async () => {
          const id = sel.getAttribute('data-id');
          const status = sel.value;
          const r = await fetch('/api/bookings/' + id + '?admin=' + encodeURIComponent(document.querySelector('#admin-pass').value), {
            method: 'PATCH',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ status })
          });
          if (!r.ok) alert('تعذّر تحديث الحالة');
        });
      });
    });
  }
});
