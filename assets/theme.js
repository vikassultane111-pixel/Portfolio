try {
  if (localStorage.getItem('vs-color-scheme') === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  }
} catch {}
