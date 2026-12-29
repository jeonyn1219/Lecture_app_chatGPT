function avatar(a,l=1,g=a.school){
const s=['#ffe1c7','#efb785','#ae704b'][a.skin],h=['#3A2E2A','#8A5A3B'][a.color],c=C.schools[g][1],ink=C.colors.ink
return `<svg class="avatar" viewBox="0 0 200 230" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="${s}" aria-label="나의 캐릭터">
<ellipse cx="100" cy="216" rx="60" ry="8" stroke="none" fill="#23264a19"/>
${a.hair===1?'<rect x="29" y="46" width="142" height="106" rx="35" fill="'+h+'"/>':''}
${[0,1].map(i=>`<g transform="${i?'translate(200) scale(-1 1)':''}">
${a.hair===2?`<circle cx="36" cy="40" r="24" fill="${h}"/>`:''}
<path d="M100 170H72L74 207H95L100 188" fill="#535582"/>
<rect x="66" y="199" width="31" height="17" rx="8" fill="${l>=3?'#FFC93C':'white'}"/>
${l>=3?'<path d="M67 211h28M77 203h6" stroke="white"/>':''}
<circle cx="55" cy="173" r="10"/><rect x="46" y="121" width="30" height="49" rx="15" fill="#fff8dd" transform="rotate(10 61 145)"/>
<path d="M46 161l20 4" stroke="${c}" stroke-width="6"/>
<circle cx="34" cy="82" r="12"/></g>`).join('')}
${l>=4?'<rect x="135" y="154" width="20" height="14" rx="5" fill="#2EC4A0"/>':''}
<rect x="65" y="112" width="70" height="70" rx="16" fill="${c}"/>
<path d="M69 173H131M100 128V178M85 122L100 136L115 122" stroke="white" fill="none"/>
<text x="114" y="158" font-size="21" fill="white" stroke="none">${g}</text>
${l>=5?'<path d="M80 120L100 154L120 120" stroke="#ff6f59" stroke-width="7" fill="none"/><circle cx="100" cy="157" r="12" fill="#FFC93C"/>':''}
<rect x="34" y="22" width="132" height="106" rx="51"/>
<path d="M32 78C9 -14 189 -14 168 78Q145 69 135 44${['Q123 59 103 61L108 48Q76 69 52 60','L134 62H61L62 47','Q111 72 84 54L76 64L56 56','Q123 71 103 47Q82 74 68 50'][a.hair]}Q48 72 32 78" fill="${h}"/>
${l>=2?`<path d="M34 58Q100 41 166 58V71Q100 56 34 71Z" fill="${c}"/>`:''}
${[70,130].map(x=>`<g transform="translate(${x} 85)"><ellipse cy="14" rx="11" ry="5" fill="#f88" stroke="none"/>${['<ellipse rx="5" ry="8" fill="'+ink+'"/><circle cy="-3" r="2" fill="white" stroke="none"/>','<path d="M-7 1Q0 -11 7 1" fill="none"/>','<circle r="5" fill="'+ink+'"/>'][a.eye]}</g>`).join('')}
${['<path d="M91 101Q100 111 109 101" fill="none"/>','<path d="M90 100H110Q100 122 90 100" fill="#ff9595"/>','<circle cx="100" cy="104" r="5" fill="#ff9595"/>'][a.mouth]}</svg>`
}
