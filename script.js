document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formVideoRequest');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    console.log(form)
    await fetch('http://localhost:7777/video-request', {
        method: 'POST',
        body: formData,
    });
  });
});