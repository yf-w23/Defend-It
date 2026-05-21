export function ThemeScript() {
  const script = `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)defendit-theme=(dark|light)/);var t=localStorage.getItem('defendit-theme')||(m&&m[1])||'dark';document.documentElement.classList.remove('light','dark');document.documentElement.classList.add(t);}catch(e){document.documentElement.classList.add('dark');}})();`;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
