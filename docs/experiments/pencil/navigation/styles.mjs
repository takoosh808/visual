export const styles = `
  body:has(#classroom) { align-content: start; padding-top: 16px; row-gap: 12px }
  #classroom { display:flex; gap:clamp(5px,2vw,18px); font-size:clamp(16px,4vw,21px); z-index:6 }
  #classroom a,.directory .action {
    display:inline-block; padding:9px clamp(7px,2vw,20px);
    border: 2px solid #61351e; border-radius: 8px 5px 12px 6px;
    background:#fff8e4; color:#49291d; text-decoration:none;
    box-shadow:2px 3px #61351e; font:inherit;
  }
  #classroom a:nth-child(2) { transform:rotate(-1deg) }
  #classroom a[aria-current],.directory .action { background:#ffda76 }
  #classroom a:hover,.directory .action:hover { background:#d6efe4; text-decoration:underline }
  .directory { position:relative; z-index:6;
    width:min(92vw,820px); padding:clamp(18px,4vw,44px) clamp(18px,5vw,56px);
    background:linear-gradient(#fff9eade,#fff9eade),var(--grain),var(--paper);
    border:3px solid var(--ink); border-radius:9px 15px 8px 12px;
    box-shadow:4px 5px #fff5d7,6px 8px #61351e;
    font-size:clamp(18px,3vw,22px); overflow-wrap:anywhere;
  }
  .directory h1 { width:fit-content; color:#17665f; border-bottom:5px solid #efac36 }
  .directory .art { float:right; width:22%; margin:0 0 8px 16px; transform:rotate(-4deg) }
  @media(max-width:540px) { .directory .art { width:55px; margin-left:5px } }
  .directory article { border-top:2px dashed #975028; padding:22px 0 6px; margin-top:22px }
  .directory h2 { margin:10px 0 0; font-size:1.45em }
  .directory p { line-height:1.4 }
  .directory .tab { padding:3px 10px; background:#cdece1; color:#124c47; display:inline-block; transform:rotate(-1deg) }
  .directory article + article .tab { background:#ffddc4; color:#743715 }
  .directory a { color:#105e55 }
  .directory .action { margin:4px 0 8px; white-space:normal }
  #classroom a:focus-visible,.directory :is(a,button):focus-visible { outline:3px dashed #174d72; outline-offset:4px }
`;
