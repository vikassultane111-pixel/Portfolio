try {
  if (localStorage.getItem('vs-color-scheme') === 'light') {
    document.documentElement.dataset.theme = 'light';
  }
} catch {}
