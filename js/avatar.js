function avatar(a,l=1,g=a.school){
const s=['#ffe1c7','#efb785','#ae704b'][a.skin],h=['#3A2E2A','#8A5A3B'][a.color],c=C.schools[g][1],ink=C.colors.ink
const female=a.gender===1
const backHair=[
'M27 62Q26 6 100 7Q174 6 173 62L178 110Q158 133 100 121Q42 133 22 110Z',
'M28 68Q25 6 100 6Q175 6 172 68L178 146Q146 166 100 147Q54 166 22 146Z',
'',
'M27 63Q25 6 100 6Q175 6 173 63C166 88 198 93 175 119Q197 153 157 160Q145 171 126 147H74Q55 171 43 160Q3 153 25 119C2 93 34 88 27 63Z'][a.hair]
const fringe=(female?[
'M29 103C12 -23 188 -23 171 103Q151 83 147 54L134 62L129 47L122 61H78L74 48L68 61L53 54Q48 85 29 103Z',
'M31 114C7 -23 190 -23 169 114Q146 93 143 56Q115 50 95 29Q80 59 52 65Q49 95 31 114Z',
'M32 81C8 -15 192 -15 168 81Q145 65 143 46Q114 72 93 48L82 62L56 52Q49 72 32 81Z',
'M30 118Q13 100 29 69C9 5 87 -4 106 12C136 -1 190 23 171 74Q188 101 165 118Q168 96 152 82L146 57Q121 54 109 33Q96 63 56 61Q57 79 40 90Z'
]:[
'M32 78Q20 31 56 21L48 12L76 15L91 4L103 13L132 6L128 15Q179 19 168 78L146 49L135 55L122 40L101 52L103 41L73 53L74 42L52 51Z',
'M32 78Q8 12 78 10Q90 10 95 20Q117 -2 149 15Q183 32 168 78L151 55Q111 63 96 33Q78 66 51 57Z',
'M32 78C4 -18 196 -18 168 78L147 53L143 65L129 56Q106 69 79 63L82 55L57 62L52 50Z',
'M33 79Q10 67 23 47Q9 26 41 23Q43 4 71 13Q87 -5 107 10Q128 -1 142 16Q170 9 170 34Q192 49 168 78L151 53Q142 72 126 53Q113 73 97 52Q80 71 66 53Q53 67 45 54Z'
])[a.hair]
return `<svg class="avatar" viewBox="0 0 200 230" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="${s}" aria-label="나의 캐릭터">
<ellipse cx="100" cy="216" rx="60" ry="8" stroke="none" fill="#23264a19"/>
${female&&backHair?`<path stroke="none" fill="${h}" d="${backHair}"/>`:''}
${[0,1].map(i=>`<g transform="${i?'translate(200) scale(-1 1)':''}">
${female&&a.hair===2?`<circle cx="36" cy="40" r="24" stroke="none" fill="${h}"/>`:''}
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
<path d="${fringe}"${female?' stroke="none"':''} fill="${h}"/>
${l>=2?`<path d="M34 58Q100 41 166 58V71Q100 56 34 71Z" fill="${c}"/>`:''}
${[70,130].map(x=>`<g transform="translate(${x} 85)"><ellipse cy="14" rx="11" ry="5" fill="#f88" stroke="none"/>${['<ellipse rx="5" ry="8" fill="'+ink+'"/><circle cy="-3" r="2" fill="white" stroke="none"/>','<path d="M-7 1Q0 -11 7 1" fill="none"/>','<circle r="5" fill="'+ink+'"/>'][a.eye]}</g>`).join('')}
${['<path d="M91 101Q100 111 109 101" fill="none"/>','<path d="M90 100H110Q100 122 90 100" fill="#ff9595"/>','<circle cx="100" cy="104" r="5" fill="#ff9595"/>'][a.mouth]}</svg>`
}