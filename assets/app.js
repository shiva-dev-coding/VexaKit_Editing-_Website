const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const tools=[
{id:"compress",name:"Image Compressor",cat:"Image",icon:"▧",desc:"Shrink image file sizes while keeping them crisp.",tag:"IMAGE OPTIMIZATION",tone:"#ff9278",tint:"#ff92781c",featured:true},
{id:"resize",name:"Image Resizer",cat:"Image",icon:"↗",desc:"Resize images to exact dimensions in seconds.",tag:"IMAGE OPTIMIZATION",tone:"#80d9bd",tint:"#80d9bd1c",featured:true},
{id:"convert",name:"Image Converter",cat:"Image",icon:"⇄",desc:"Convert JPG, PNG and WebP right in your browser.",tag:"IMAGE OPTIMIZATION",tone:"#b5a7ff",tint:"#b5a7ff1c",featured:true},
{id:"crop",name:"Image Cropper",cat:"Image",icon:"⌗",desc:"Crop and export images with a custom aspect ratio.",tone:"#ffad78",tint:"#ffad781c"},
{id:"palette",name:"Color Palette",cat:"Generators",icon:"◉",desc:"Build a harmonious palette and copy every hex code.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"gradient",name:"Gradient Maker",cat:"Generators",icon:"◒",desc:"Create beautiful CSS gradients with live preview.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"qr",name:"QR Code Generator",cat:"Generators",icon:"▦",desc:"Make downloadable QR codes for links and text.",tone:"#ff9278",tint:"#ff92781c"},
{id:"password",name:"Password Generator",cat:"Generators",icon:"⌑",desc:"Create strong random passwords with custom rules.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"uuid",name:"UUID Generator",cat:"Developer",icon:"⌘",desc:"Generate unique UUID identifiers in bulk.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"hash",name:"Text Hash Generator",cat:"Developer",icon:"#",desc:"Create SHA-1, SHA-256 and SHA-512 hashes.",tone:"#ffad78",tint:"#ffad781c"},
{id:"json",name:"JSON Formatter",cat:"Developer",icon:"{}",desc:"Format, validate and minify JSON data.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"base64",name:"Base64 Encoder",cat:"Developer",icon:"⇄",desc:"Encode and decode Base64 strings safely.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"url",name:"URL Encoder",cat:"Developer",icon:"↗",desc:"Encode or decode URL components.",tone:"#ff9278",tint:"#ff92781c"},
{id:"regex",name:"Regex Tester",cat:"Developer",icon:".*",desc:"Test regular expressions and inspect matches.",tone:"#ffad78",tint:"#ffad781c"},
{id:"word",name:"Word Counter",cat:"Text",icon:"¶",desc:"Count words, characters, sentences and reading time.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"case",name:"Text Case Converter",cat:"Text",icon:"Aa",desc:"Switch text between popular writing cases.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"lorem",name:"Lorem Ipsum",cat:"Text",icon:"≋",desc:"Generate placeholder text by paragraphs or words.",tone:"#ffad78",tint:"#ffad781c"},
{id:"markdown",name:"Markdown Preview",cat:"Text",icon:"M↓",desc:"Write Markdown and preview a clean rendered version.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"percentage",name:"Percentage Calculator",cat:"Numbers",icon:"%",desc:"Calculate percentages, increases and decreases.",tone:"#ff9278",tint:"#ff92781c"},
{id:"unit",name:"Unit Converter",cat:"Numbers",icon:"⇌",desc:"Convert common length, weight and temperature units.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"age",name:"Age Calculator",cat:"Numbers",icon:"◷",desc:"Find your exact age in years, months and days.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"bmi",name:"BMI Calculator",cat:"Numbers",icon:"◎",desc:"Estimate BMI using height and weight.",tone:"#ffad78",tint:"#ffad781c"},
{id:"tip",name:"Tip & Split Calculator",cat:"Numbers",icon:"÷",desc:"Split a bill and calculate a fair tip.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"loan",name:"Loan Calculator",cat:"Numbers",icon:"₹",desc:"Estimate monthly payments and total interest.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"timestamp",name:"Timestamp Converter",cat:"Developer",icon:"◴",desc:"Convert Unix timestamps and readable dates.",tone:"#ff9278",tint:"#ff92781c"},
{id:"pomodoro",name:"Focus Timer",cat:"Productivity",icon:"◷",desc:"A calm Pomodoro timer for focused work sessions.",tone:"#ff9278",tint:"#ff92781c"},
{id:"stopwatch",name:"Stopwatch",cat:"Productivity",icon:"◉",desc:"Track elapsed time with lap support.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"csv",name:"CSV Viewer",cat:"Productivity",icon:"▤",desc:"Open, inspect and search CSV files as a table.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"invoice",name:"Invoice Maker",cat:"Productivity",icon:"▧",desc:"Create a simple printable invoice PDF from your browser.",tone:"#ffad78",tint:"#ffad781c"},
{id:"favicon",name:"Favicon Generator",cat:"Image",icon:"✳",desc:"Turn a text symbol into a downloadable app icon.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"pdfjpg",name:"PDF to JPG",cat:"Documents",icon:"▧",desc:"Turn PDF pages into downloadable JPG images.",tone:"#ff9278",tint:"#ff92781c"},
{id:"jpgpdf",name:"JPG to PDF",cat:"Documents",icon:"▤",desc:"Combine one or more images into a clean PDF.",tone:"#80d9bd",tint:"#80d9bd1c"},
{id:"jpegtjpg",name:"JPEG to JPG",cat:"Image",icon:"⇄",desc:"Convert JPEG photos into standard JPG downloads.",tone:"#b5a7ff",tint:"#b5a7ff1c"},
{id:"jpgpptx",name:"JPG to PPTX",cat:"Documents",icon:"▦",desc:"Create a PowerPoint presentation from your photos.",tone:"#ffad78",tint:"#ffad781c"}
];
const requestedToolNames=`
JPG to PDF
PDF to JPG
JPG to PNG
PNG to JPG
JPG to JPEG
JPEG to JPG
JPG to WEBP
WEBP to JPG
PNG to WEBP
WEBP to PNG
HEIC to JPG
HEIC to PNG
BMP to JPG
TIFF to JPG
GIF to JPG
SVG to PNG
PNG to SVG
AVIF to JPG
AVIF to PNG
Image to Base64
Base64 to Image
Image to PDF
PDF to Image
Image Resizer
Image Compressor
Image Cropper
Image Rotator
Image Flipper
Image Blur
Image Sharpener
Image Enhancer
Image Grayscale Converter
Image Color Inverter
Image Watermark Adder
Image Border Adder
Image Rounded Corners
Image Pixelator
Image Color Picker
Image Metadata Viewer
Image Metadata Remover
EXIF Data Viewer
DPI Changer
Image Quality Changer
Image Collage Maker
Image Merger
Image Splitter
PDF to PNG
PDF to WEBP
PDF to HTML
PDF to TXT
TXT to PDF
PDF Compressor
PDF Merger
PDF Splitter
PDF Editor
PDF Cropper
PDF Rotator
PDF Page Remover
PDF Page Extractor
PDF Page Reorder
PDF Page Number Adder
PDF Watermark Adder
PDF Signer
PDF Metadata Editor
PDF Metadata Remover
PDF Form Filler
PDF Text Extractor
PDF Image Extractor
PDF Compare
PDF Flatten
PDF to Base64
MP4 to GIF
GIF to MP4
Video Converter
Video Compressor
Video Trimmer
Video Cutter
Video Merger
Video Splitter
Video Cropper
Video Resizer
Video Rotator
Video Flipper
Video Speed Changer
Video Slow Motion
Video Reverser
Video Muter
Video Audio Extractor
Video Thumbnail Maker
Video Watermark Adder
Video Resolution Changer
Video Frame Rate Changer
Video Metadata Viewer
Video Brightness Adjuster
Video Contrast Adjuster
Video Format Detector
MP3 to WAV
WAV to MP3
MP3 to AAC
AAC to MP3
MP3 to FLAC
FLAC to MP3
MP3 to OGG
OGG to MP3
M4A to MP3
Audio Converter
Audio Compressor
Audio Cutter
Audio Trimmer
Audio Merger
Audio Splitter
Audio Joiner
Audio Speed Changer
Audio Pitch Changer
Audio Volume Changer
Audio Reverser
Audio Extractor
Audio Equalizer
Audio Metadata Editor
Audio Waveform Generator
Audio Silence Remover
Word Counter
Character Counter
Sentence Counter
Paragraph Counter
Line Counter
Uppercase to Lowercase
Lowercase to Uppercase
Title Case Converter
Sentence Case Converter
Text Reverser
Text Sorter
Duplicate Line Remover
Extra Space Remover
Empty Line Remover
Line Break Remover
Text Repeater
Text Replacer
Find and Replace
Text Diff Checker
Text Compare
Text Formatter
Text Encoder
Text Decoder
URL Encoder
URL Decoder
HTML Encoder
HTML Decoder
Unicode Converter
ASCII Converter
Morse Code Converter
Lorem Ipsum Generator
Fancy Text Generator
Small Text Generator
Strikethrough Text Generator
Slug Generator
JSON Formatter
JSON Validator
JSON Minifier
JSON Beautifier
JSON to XML
XML to JSON
JSON to CSV
CSV to JSON
JSON to YAML
YAML to JSON
HTML Formatter
HTML Minifier
CSS Formatter
CSS Minifier
JavaScript Formatter
JavaScript Minifier
SQL Formatter
SQL Minifier
Code Beautifier
Code Minifier
Base64 Encoder
Base64 Decoder
UUID Generator
GUID Generator
MD5 Generator
SHA256 Generator
SHA512 Generator
Regex Tester
Regex Generator
Cron Expression Generator
Timestamp Converter
Color Code Converter
QR Code Generator
QR Code Reader
Barcode Generator
User Agent Viewer
HTTP Header Formatter
Basic Calculator
Scientific Calculator
Percentage Calculator
Age Calculator
Date Calculator
Time Calculator
Discount Calculator
GST Calculator
Loan Calculator
EMI Calculator
Interest Calculator
Compound Interest Calculator
Simple Interest Calculator
Length Converter
Weight Converter
Temperature Converter
Area Converter
Volume Converter
Speed Converter
Data Storage Converter
Timezone Converter
Fuel Cost Calculator
QR Code Generator
Barcode Generator
Password Generator
Password Strength Checker
Username Generator
Random Number Generator
Random Name Generator
Random Color Generator
UUID Generator
Lorem Ipsum Generator
Fake Data Generator
Invoice Generator
Resume Builder
Cover Letter Generator
Business Name Generator
Slogan Generator
Hashtag Generator
Meta Tag Generator
Favicon Generator
Robots.txt Generator
Sitemap Generator
CSS Gradient Generator
CSS Box Shadow Generator
Glassmorphism Generator
Neumorphism Generator
Color Palette Generator
Color Scheme Generator
Text Encryptor
Text Decryptor
AES Encryptor
AES Decryptor
Hash Generator
Hash Checker
Privacy Policy Generator
Terms and Conditions Generator
Meta Tag Analyzer
Keyword Density Checker
Word Count Checker
SERP Preview Tool
Open Graph Generator
Twitter Card Generator
Canonical URL Checker
Schema Markup Generator
HTML Previewer
CSS Playground
JavaScript Playground
Markdown Previewer
HTML to Markdown
Markdown to HTML
Color Picker
URL Shortener (local generation only)
URL Expander (where browser access permits)
Link Extractor
HTTP Status Checker (where browser access permits)
Redirect Checker (where browser access permits)
YouTube Thumbnail Maker
YouTube Title Generator
YouTube Description Generator
YouTube Tags Generator
YouTube Hashtag Generator
Instagram Caption Generator (template-based)
Instagram Hashtag Generator (template-based)
Instagram Image Resizer
Instagram Story Resizer
Facebook Post Resizer
Facebook Cover Maker
Twitter Post Resizer
Twitter Header Maker
Social Media Image Resizer
Social Media Bio Generator
File Compressor
File Extractor
ZIP Creator
ZIP Extractor
RAR Extractor (supported formats)
7Z Extractor (supported formats)
TAR Extractor
GZIP Extractor
File Merger
File Splitter
File Renamer
File Size Checker
File Type Checker
File Extension Checker
File Metadata Viewer
Duplicate File Finder
File Hash Checker
MIME Type Checker
QR Code Scanner
QR Code Customizer
Multiple Images to PDF
Screenshot to PDF
PDF Page Organizer
PDF Page Duplicate
PDF Page Rotate
PDF Page Size Changer
Image to Favicon
Favicon to PNG
SVG Optimizer
SVG Viewer
GIF Resizer
GIF Compressor
GIF Splitter
GIF Merger
Video Thumbnail Extractor
Video to Frames
Audio to Waveform
Audio Silence Detector
SRT to VTT
VTT to SRT
CSV Cleaner
CSV Duplicate Remover
XML Formatter
YAML Formatter
Markdown Editor
HTML Entity Converter
Website Color Extractor
CSS Unit Converter
PX to REM
REM to PX
PX to EM
EM to PX
HEX to RGB
RGB to HEX
RGB to HSL
HSL to RGB
JSON to TypeScript
JSON to Java Class
HTML Table Generator
CSS Button Generator
CSS Animation Generator
CSS Border Radius Generator
CSS Transform Generator
CSS Flexbox Generator
CSS Grid Generator
HTML Form Generator
SQL Query Formatter
Regex Cheat Sheet
Markdown Table Generator
File Previewer
File Content Viewer
File Encoding Detector
File Checksum Calculator
File Comparison Tool
Text File Merger
PDF File Size Estimator
Image File Size Estimator
ZIP File Size Estimator
Batch File Renamer
Batch Image Converter
Word Frequency Counter
Reading Time Calculator
Speaking Time Calculator
Text to Slug
Slug to Text
Remove Emojis from Text
Remove Special Characters
Remove Numbers from Text
Extract Emails from Text
Extract URLs from Text
Extract Phone Numbers from Text
Text Line Numbering
Text Padding Generator
Text Truncator
Text to Binary
Binary to Text
Text to Hex
Hex to Text
Text to ASCII Art
Gradient Color Picker
Gradient Palette Generator
Color Contrast Checker
Color Blindness Simulator
Image Color Palette Extractor
Image Pixel Counter
Image Aspect Ratio Calculator
Social Media Post Designer
YouTube Thumbnail Designer
Logo Maker
QR Code Poster Maker
ID Photo Layout Maker
Color Converter
Color Mixer
Color Shades Generator
Color Tints Generator
Color Name Finder
Random Password Generator
Random Emoji Generator
Random Quote Generator (offline collection)
Countdown Timer
Pomodoro Timer
Alarm Clock
World Clock (browser timezone)
Calendar Generator
Date Difference Calculator
Age Difference Calculator
Week Number Calculator
Leap Year Checker
Roman Numeral Converter
Number to Words Converter
Number System Converter
Binary to Decimal
Decimal to Binary
Hex to Decimal
Decimal to Hex
Octal to Decimal
Decimal to Octal
Fraction Calculator
Ratio Calculator
Average Calculator
Median Calculator
Standard Deviation Calculator
Probability Calculator
Scientific Notation Converter
Percentage Increase Calculator
Percentage Decrease Calculator
GPA Calculator
Grade Calculator
Attendance Calculator
Marks Percentage Calculator
Typing Speed Test
Reaction Time Test
Keyboard Tester
Mouse Tester
Screen Resolution Checker
Aspect Ratio Calculator
Pixel Density Calculator
Unit Price Calculator
Recipe Measurement Converter
Cooking Temperature Converter
Shoe Size Converter
Clothing Size Converter
Roman Numeral Generator
Barcode Reader
Text to QR Code
WiFi QR Code Generator
vCard QR Code Generator
Email QR Code Generator
Phone QR Code Generator
URL QR Code Generator
QR Code to Text
Image to Data URI
Data URI to Image
HTML Color Code Finder
CSS Filter Generator
CSS Text Shadow Generator
CSS Gradient Text Generator
CSS Loader Generator
CSS Toggle Switch Generator
CSS Tooltip Generator
CSS Card Generator
CSS Glass Effect Generator
CSS Neumorphism Generator
CSS Clip Path Generator
CSS Triangle Generator
CSS Ribbon Generator
CSS Pattern Generator
HTML Boilerplate Generator
Meta Description Length Checker
HTML Tag Counter
CSS Specificity Calculator
JavaScript Array Explorer
JavaScript Object Viewer
JSON Tree Viewer
JSON Path Tester
XML Tree Viewer
CSV to HTML Table
HTML Table to CSV
TSV to CSV
CSV to TSV
Text to CSV
CSV to Text
Markdown to PDF
Text File to PDF
Text File to HTML
HTML to Text
HTML Entity Encoder
HTML Entity Decoder
Unicode Text Converter
Emoji Picker
Emoji Search
Text Cleaner
Text Deduplicator
Text Alphabetizer
Text Randomizer
Text Combiner
Text Splitter
Text Character Replacer
Line Break Converter
Tab to Space Converter
Space to Tab Converter
Duplicate Word Remover
Repeated Character Remover
Alternating Case Converter
Small Caps Generator
Upside Down Text Generator
Bubble Text Generator
Zalgo Text Generator
Mirror Text Generator
Binary Code Translator
Morse Code Translator
NATO Phonetic Alphabet Converter
Braille Text Converter
File Hash Calculator
SHA256 Checksum Calculator
SHA512 Checksum Calculator
MD5 Checksum Calculator
File Signature Checker
EXIF Viewer
EXIF Remover
Image DPI Calculator
Image Aspect Ratio Finder
Image Color Counter
Image Transparency Checker
Image Duplicate Checker
Image Contact Sheet Maker
Image Border Generator
Image Frame Generator
Image Joiner
Image Comparison Slider
Image Pixelate Tool
Image Blur Tool
Image Sharpen Tool
Image Grayscale Tool
Image Sepia Filter
Image Brightness Adjuster
Image Contrast Adjuster
Image Saturation Adjuster
Image Hue Changer
Image Flip Tool
Image Mirror Tool
Image Rotation Tool
Image Watermark Generator
Video Aspect Ratio Calculator
Video Frame Rate Calculator
Video Duration Calculator
Video Resolution Checker
Audio Duration Calculator
Audio Bitrate Calculator
Audio Sample Rate Converter
Audio Channel Converter
Audio Volume Normalizer
Audio Fade In Tool
Audio Fade Out Tool
Audio Format Detector
Batch Image Resizer
Batch Image Compressor
Batch PDF Merger
Batch PDF Converter
`.trim().split("\n").map(name=>name.trim()).filter(Boolean);
const nameKey=name=>name.toLowerCase().replace(/[^a-z0-9]/g,"");
function toolCategory(name){
 const n=name.toLowerCase();
 if(/\b(video|mp4|gif to mp4)\b/.test(n))return"Video";
 if(/\b(audio|mp3|wav|aac|flac|ogg|m4a)\b/.test(n))return"Audio";
 if(/\b(file|zip|rar|7z|tar|gzip|sha256 checksum|sha512 checksum|md5 checksum|checksum calculator)\b/.test(n))return"Files";
 if(/\b(srt to vtt|vtt to srt)\b/.test(n))return"Text";
 if(/\b(instagram image resizer|instagram story resizer|facebook post resizer|facebook cover maker|twitter post resizer|twitter header maker|social media image resizer)\b/.test(n))return"Image";
 if(/\b(instagram|facebook|twitter|youtube|social media|hashtag)\b/.test(n))return"Social";
 if(/\b(pdf|txt to pdf|text file merger|text file to (pdf|html))\b/.test(n))return"Documents";
 if(/\b(image|jpg|jpeg|png|webp|heic|bmp|tiff|avif|svg|exif|dpi)\b/.test(n))return"Image";
 if(/\b(px to rem|rem to px|px to em|em to px|hex to rgb|rgb to hex|rgb to hsl|hsl to rgb|css specificity|javascript array|javascript object|json tree|json path|xml tree)\b/.test(n))return"Developer";
 if(/\b(calculator|converter|conversion|timezone|fuel cost|interest|length|weight|temperature|area|volume|speed|storage)\b/.test(n))return"Numbers";
 if(/\b(privacy policy|terms and conditions|encrypt|decrypt|password strength|hash checker)\b/.test(n))return"Security";
 if(/\b(meta tag|robots|sitemap|serp|open graph|canonical|schema markup|url shortener|url expander|link extractor|http status|redirect checker)\b/.test(n))return"Web";
 if(/\b(generator|maker|builder|random|fake data|color palette|color scheme|qr code|barcode|lorem ipsum)\b/.test(n))return"Generators";
 if(/\b(json|xml|yaml|csv|html|css|javascript|sql|base64|uuid|guid|md5|sha|regex|cron|timestamp|user agent|http header|code beautifier|code minifier|color code|unicode|ascii|morse)\b/.test(n))return"Developer";
 if(/\b(text|word|character|sentence|paragraph|line|uppercase|lowercase|case|slug|markdown)\b/.test(n))return"Text";
 return"Productivity";
}
const catalogTone={Image:["#80d9bd","#80d9bd1c","▧"],Documents:["#ff9278","#ff92781c","▤"],Video:["#b5a7ff","#b5a7ff1c","▶"],Audio:["#80d9bd","#80d9bd1c","♫"],Files:["#ffad78","#ffad781c","▣"],Social:["#ff9278","#ff92781c","◎"],Numbers:["#ffad78","#ffad781c","％"],Security:["#b5a7ff","#b5a7ff1c","◇"],Web:["#80d9bd","#80d9bd1c","↗"],Generators:["#b5a7ff","#b5a7ff1c","✳"],Developer:["#80d9bd","#80d9bd1c","⌘"],Text:["#ff9278","#ff92781c","¶"],Productivity:["#ffad78","#ffad781c","◷"]};
const existingNames=new Set(tools.map(t=>nameKey(t.name))),usedIds=new Set(tools.map(t=>t.id));
for(const name of requestedToolNames){
 const key=nameKey(name);
 if(existingNames.has(key))continue;
 let id=name.toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 if(usedIds.has(id))id=`${id}-tool`;
 const cat=toolCategory(name),[tone,tint,icon]=catalogTone[cat];
 tools.push({id,name,cat,icon,desc:`Use ${name.toLowerCase()} right in your browser. Select inputs, run the tool and review the result.`,tone,tint});
 existingNames.add(key);usedIds.add(id);
}
let activeFilter="All",search="",listMode=false,currentTool=null,currentView="home",focusInterval=null,stopwatchState={start:0,elapsed:0,running:false,laps:[]};
const cats=[["Image","▧","Image tools"],["Documents","▤","Document tools"],["Video","▶","Video tools"],["Audio","♫","Audio tools"],["Text","¶","Text tools"],["Developer","⌘","Developer tools"],["Numbers","％","Number tools"],["Generators","✳","Generators"],["Web","↗","Web tools"],["Social","◎","Social tools"],["Files","▣","File tools"],["Security","◇","Security tools"],["Productivity","◷","Productivity"]];
const libraryPromises={};
const conversionUrls=[];
const conversionLibraries={
 pdfjs:{src:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",worker:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"},
 jspdf:{src:"https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js"},
 pptx:{src:"https://cdn.jsdelivr.net/gh/gitbrent/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"}
};
function loadConversionLibrary(name){
 const globalReady=name==="pdfjs"?window.pdfjsLib:name==="jspdf"?window.jspdf?.jsPDF:window.PptxGenJS;
 if(globalReady)return Promise.resolve(globalReady);
 if(libraryPromises[name])return libraryPromises[name];
 const config=conversionLibraries[name];
 if(!config)return Promise.reject(new Error("Unsupported conversion library."));
 libraryPromises[name]=new Promise((resolve,reject)=>{
  const script=document.createElement("script");
  script.src=config.src;script.async=true;
  script.onload=()=>{const library=name==="pdfjs"?window.pdfjsLib:name==="jspdf"?window.jspdf?.jsPDF:window.PptxGenJS;if(!library){delete libraryPromises[name];reject(new Error("The conversion library did not initialize correctly."));return}if(name==="pdfjs")library.GlobalWorkerOptions.workerSrc=config.worker;resolve(library)};
  script.onerror=()=>{delete libraryPromises[name];reject(new Error("Could not load the conversion library. Check your internet connection and try again."))};
  document.head.appendChild(script);
 });
 return libraryPromises[name];
}
function releaseConversionUrls(){conversionUrls.splice(0).forEach(url=>URL.revokeObjectURL(url))}
function trackConversionUrl(blob){const url=URL.createObjectURL(blob);conversionUrls.push(url);return url}
function toast(msg,kind="success"){const el=document.createElement("div");el.className="toast "+kind;el.textContent=msg;$("#toastRegion").append(el);setTimeout(()=>el.remove(),2600)}
function save(key,val){try{localStorage.setItem("vexakit_"+key,JSON.stringify(val))}catch(e){}}
function load(key,def){try{return JSON.parse(localStorage.getItem("vexakit_"+key))??def}catch(e){return def}}
function favs(){return load("favorites",[])}
function recent(){return load("recent",[])}
function addRecent(id){let a=[id,...recent().filter(x=>x!==id)].slice(0,8);save("recent",a)}
function iconMarkup(t){return `<span class="tool-symbol" style="--tone:${t.tone};--tint:${t.tint}">${t.icon}</span>`}
function renderCats(){$("#categoryNav").innerHTML=cats.map(c=>`<button class="nav-item" data-cat="${c[0]}"><span class="cat-emoji">${c[1]}</span>${c[2]}</button>`).join("");$("#filterRow").innerHTML=[["All","All tools"],...cats.map(c=>[c[0],c[2].replace(/ tools?$/i,"")])].map(([key,label])=>`<button class="filter-chip${key==="All"?" selected":""}" data-filter="${key}">${label}<span>${key==="All"?tools.length:tools.filter(t=>t.cat===key).length}</span></button>`).join("");$$("[data-cat]").forEach(b=>b.onclick=()=>{activeFilter=b.dataset.cat;search="";$("#mainSearch").value="";hideSuggestions();setView("home");renderTools();$("#sidebar").classList.remove("open")})}
function searchRank(tool,query){
 const q=query.toLowerCase().trim(),name=tool.name.toLowerCase(),tokens=q.split(/\s+/).filter(Boolean);
 if(!q)return 0;
 const searchable=`${name} ${tool.desc} ${tool.cat}`.toLowerCase();
 if(!tokens.every(token=>searchable.includes(token)))return-1;
 if(name===q)return 100;
 if(name.startsWith(q))return 80;
 if(name.split(/\s+/).some(word=>word.startsWith(q)))return 65;
 if(tokens.every(token=>name.split(/\s+/).some(word=>word.startsWith(token))))return 55;
 return 30;
}
function filtered(){return tools.filter(t=>(activeFilter==="All"||t.cat===activeFilter)&&searchRank(t,search)>=0)}
function hideSuggestions(){const box=$("#searchSuggestions");if(box){box.hidden=true;box.replaceChildren()}$("#mainSearch").setAttribute("aria-expanded","false");$("#mainSearch").removeAttribute("aria-activedescendant")}
function renderSuggestions(query){
 const box=$("#searchSuggestions"),input=$("#mainSearch"),q=query.trim();
 if(!q){hideSuggestions();return}
 const matches=tools.map(tool=>({tool,rank:searchRank(tool,q)})).filter(item=>item.rank>=0).sort((a,b)=>b.rank-a.rank||a.tool.name.localeCompare(b.tool.name)).slice(0,8);
 box.innerHTML=matches.length?matches.map(({tool},index)=>`<button class="search-suggestion${index===0?" active":""}" type="button" role="option" aria-selected="${index===0}" id="search-option-${index}" data-suggestion="${tool.id}"><span class="suggestion-icon" style="--tone:${tool.tone};--tint:${tool.tint}">${tool.icon}</span><span class="suggestion-copy"><b>${tool.name}</b><small>${tool.cat}</small></span><span class="suggestion-arrow">↗</span></button>`).join(""):`<p class="search-suggestion-empty">No matching tools yet. Try another word.</p>`;
 box.hidden=false;input.setAttribute("aria-expanded","true");
 const active=box.querySelector(".search-suggestion.active");if(active)input.setAttribute("aria-activedescendant",active.id);else input.removeAttribute("aria-activedescendant");
}
function card(t){let isFav=favs().includes(t.id);return `<article class="tool-card" data-id="${t.id}" style="--tone:${t.tone}"><div class="tool-card-top">${iconMarkup(t)}<button class="fav-mini ${isFav?"on":""}" data-fav="${t.id}" aria-label="Favorite">${isFav?"♥":"♡"}</button></div><h3>${t.name}</h3><p>${t.desc}</p><span class="card-arrow">↗</span></article>`}
function renderTools(){let arr=filtered();$("#toolsGrid").innerHTML=arr.map(card).join("");$("#toolsGrid").classList.toggle("list-view",listMode);$("#resultCount").textContent=`${arr.length} ${arr.length===1?"tool":"tools"}`;$("#emptyState").hidden=arr.length!==0;$("#toolsGrid").hidden=arr.length===0;$("#listTitle").innerHTML=(activeFilter==="All"?"Explore all tools":`Explore ${activeFilter.toLowerCase()} tools`)+`<span>.</span>`;$("#filterRow").querySelectorAll(".filter-chip").forEach(b=>{b.classList.toggle("selected",b.dataset.filter===activeFilter)});$$("[data-cat]").forEach(b=>b.classList.toggle("active",currentView==="home"&&b.dataset.cat===activeFilter));$$(".tool-card").forEach(el=>el.onclick=e=>{if(e.target.closest("[data-fav]"))return;navigateTool(el.dataset.id)});$$("[data-fav]").forEach(b=>b.onclick=e=>{e.stopPropagation();toggleFav(b.dataset.fav)})}
function renderFeatured(){let ids=["compress","qr","password"];$("#featuredGrid").innerHTML=ids.map(id=>{let t=tools.find(x=>x.id===id);return `<article class="featured-card" data-open="${id}" style="--tone:${t.tone};--tint:${t.tint};--glow:${t.tone}"><div class="featured-top">${iconMarkup(t)}<span class="featured-arrow">↗</span></div><h3>${t.name}</h3><p>${t.desc}</p><div class="featured-tag">${t.tag||t.cat.toUpperCase()}</div></article>`}).join("");$$("[data-open]").forEach(el=>el.onclick=()=>navigateTool(el.dataset.open))}
function setView(v){currentView=v;$$(".nav-item[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===v));$$("[data-cat]").forEach(b=>b.classList.toggle("active",v==="home"&&b.dataset.cat===activeFilter));if(v==="favorites"){activeFilter="All";search="";let ids=favs();$("#toolsGrid").innerHTML=tools.filter(t=>ids.includes(t.id)).map(card).join("");$("#listTitle").innerHTML="Your favorites<span>.</span>";$("#resultCount").textContent=`${ids.length} saved`;$("#toolsGrid").hidden=ids.length===0;$("#emptyState").hidden=ids.length!==0;$("#featuredSection").style.display="none";$("#filterRow").style.display="none";$("#mainSearch").value="";bindCards();$("#crumbCurrent").textContent="Favorites";return}if(v==="recent"){let ids=recent();$("#toolsGrid").innerHTML=ids.map(id=>tools.find(t=>t.id===id)).filter(Boolean).map(card).join("");$("#listTitle").innerHTML="Recently used<span>.</span>";$("#resultCount").textContent=`${ids.length} recent`;$("#toolsGrid").hidden=ids.length===0;$("#emptyState").hidden=ids.length!==0;$("#featuredSection").style.display="none";$("#filterRow").style.display="none";$("#mainSearch").value="";bindCards();$("#crumbCurrent").textContent="Recently used";return}$("#featuredSection").style.display="";$("#filterRow").style.display="";$("#crumbCurrent").textContent=activeFilter==="All"?"Overview":activeFilter;renderTools()}
function bindCards(){$$(".tool-card").forEach(el=>el.onclick=e=>{if(e.target.closest("[data-fav]"))return;navigateTool(el.dataset.id)});$$("[data-fav]").forEach(b=>b.onclick=e=>{e.stopPropagation();toggleFav(b.dataset.fav)})}
function toggleFav(id){let a=favs();a=a.includes(id)?a.filter(x=>x!==id):[id,...a];save("favorites",a);if(currentTool?.id===id)$("#favoriteTool").textContent=a.includes(id)?"♥":"♡";if(currentView==="favorites")setView("favorites");else if(currentView==="recent")setView("recent");else renderTools();toast(a.includes(id)?"Added to favorites":"Removed from favorites")}
function field(label,id,placeholder="",type="text",value=""){return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${type}" placeholder="${placeholder}" value="${value}"></div>`}
function area(label,id,placeholder="Paste or type here..."){return `<div class="field"><label for="${id}">${label}</label><textarea id="${id}" placeholder="${placeholder}"></textarea></div>`}
function button(label,id="run",cls="btn-primary"){return `<button class="btn ${cls}" id="${id}">${label}</button>`}
function result(){return `<div class="result-label">RESULT</div><div class="result-box" id="resultBox">Your result will appear here.</div>`}
function navigateTool(id){
  const t=tools.find(x=>x.id===id); if(!t) return;
  const url=new URL(location.href); url.searchParams.set("tool",id);
  history.pushState({vexakitTool:id},"",url.pathname+url.search+url.hash);
  openTool(id); window.scrollTo({top:0,behavior:"smooth"});
}
function toolGuide(t){
 const guide={
 compress:['Select an image from your device.','Choose the output quality or compression level if available.','Run compression, compare the result, then save the smaller image.'],
 resize:['Choose an image file.','Enter the target width and height in pixels.','Apply the resize and download the generated image.'],
 convert:['Choose the source image.','Select the output format supported by the tool.','Convert and save the new file.'],
 crop:['Load the image you want to crop.','Adjust the crop area or aspect ratio.','Apply the crop and download the result.'],
 palette:['Choose or generate a base colour.','Review the suggested colour swatches.','Copy individual HEX values for your design.'],
 gradient:['Choose the gradient colours and direction.','Review the live preview.','Copy the generated CSS code.'],
 qr:['Enter a URL or text to encode.','Generate the QR code and scan-test it.','Download the QR image for sharing or print.'],
 password:['Choose the desired password length.','Enable or disable character groups as needed.','Generate and copy the password; store it securely.'],
 uuid:['Choose how many identifiers to create.','Generate the UUID values.','Copy the result for your application or records.'],
 hash:['Paste or type the source text.','Choose the required hash algorithm.','Generate and copy the digest. A hash is one-way, not encryption.'],
 json:['Paste JSON into the input area.','Choose format/validate or minify.','Review errors or output, then copy the result.'],
 base64:['Enter the source text.','Choose encode or decode.','Run the operation and copy the output. Base64 is encoding, not encryption.'],
 url:['Paste the URL component or text.','Choose encode or decode.','Run the conversion and copy the result.'],
 regex:['Enter a regular expression pattern.','Paste the test text and set flags if needed.','Review highlighted matches and adjust the pattern.'],
 word:['Paste or type your text.','Review word, character, sentence and reading-time counts.','Edit the text and watch the statistics update.'],
 case:['Paste the text to transform.','Choose the target case style.','Copy the converted text.'],
 lorem:['Choose the amount of placeholder content.','Generate paragraphs or words.','Copy the generated sample text into your layout.'],
 markdown:['Write or paste Markdown in the editor.','Review the rendered preview.','Copy the Markdown source or use the preview as needed.'],
 percentage:['Enter the values requested by the calculation.','Choose the percentage operation.','Run the calculation and review the result.'],
 unit:['Choose the source and target units.','Enter the quantity to convert.','Read and copy the converted value.'],
 age:['Enter the date of birth.','Set the comparison date if the tool provides one.','Calculate and review the age breakdown.'],
 bmi:['Enter height and weight using the displayed units.','Calculate the BMI estimate.','Use the result as a screening reference, not a medical diagnosis.'],
 tip:['Enter the bill amount and tip percentage.','Set the number of people sharing the bill.','Calculate the per-person share and total.'],
 loan:['Enter the principal, annual interest rate and loan term.','Calculate the estimated instalment.','Review total repayment and estimated interest. Actual lender terms may differ.'],
 timestamp:['Enter a Unix timestamp or select a date/time.','Choose the conversion direction.','Convert and review the local and UTC date representations.'],
 pomodoro:['Set the focus and break durations.','Start the timer and work until the focus interval ends.','Pause or reset whenever needed; take the break when prompted.'],
 stopwatch:['Press Start to begin timing.','Use Lap to record split times.','Press Reset to clear the elapsed time and laps.'],
 csv:['Choose a CSV file from your device.','Use the search field to filter visible rows.','Download the filtered CSV if you need a separate copy.'],
 invoice:['Enter the business, client and invoice details.','Add line items using the format shown in the tool.','Create the invoice and use the print dialog to save it as PDF.'],
 favicon:['Enter a letter or symbol for the icon.','Choose background and foreground colours.','Preview and download the PNG favicon.'],
 pdfjpg:['Choose a PDF file from your device.','Set image quality and render the pages.','Download each page as a JPG image.'],
 jpgpdf:['Choose one or more JPG/JPEG images.','Select a page size and create your PDF.','Download the combined PDF file.'],
 jpegtjpg:['Choose one or more JPEG photos.','Convert them to standard JPG image files.','Download each converted image.'],
 jpgpptx:['Choose one or more JPG/JPEG photos.','Create one slide per image.','Download the PowerPoint presentation.']
 };
 const steps=guide[t.id]||['Enter the information requested by the tool.','Choose the available options and run the tool.','Review, copy or download the result.'];
 return `<section class="tool-guide"><div class="guide-heading"><span>HOW IT WORKS</span><h3>How to use ${t.name}</h3><p>${t.desc} This tool runs in your browser; choose the inputs below and review the result before using it elsewhere.</p></div><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol><div class="guide-note"><b>Privacy note</b><span>Files and text are processed locally in your browser for this tool. Avoid closing the page before saving any result you need.</span></div></section>`;
}
function genericToolUI(t){
 const textTool=["Text","Developer","Generators","Numbers","Security","Web","Social","Productivity"].includes(t.cat);
 const base64Image=/base64 to image|data uri to image/i.test(t.name);
 if(/qr code scanner|qr code reader|barcode reader/i.test(t.name))return `<div class="dropzone"><strong>Select an image containing a code</strong>Scanning uses the browser's built-in BarcodeDetector when available; no API key is needed.<input id="genericFile" type="file" accept="image/*"></div>${button("Scan image","runGeneric")}${result()}<p class="subtle" id="genericStatus">Choose a QR or barcode image.</p>`;
 if((t.cat==="Image"&&!base64Image)||(!textTool&&!base64Image)){
  const accept=t.cat==="Image"?"image/*":t.cat==="Documents"?"application/pdf,.pdf,.txt,.doc,.docx":t.cat==="Video"?"video/*":t.cat==="Audio"?"audio/*":".*";
  const imageOptions=t.cat==="Image"&&/resizer|quality changer/i.test(t.name)?`<div class="field-grid">${/resizer/i.test(t.name)?field("Width (px)","genericWidth","","number","1080")+field("Height (px)","genericHeight","","number",/story/i.test(t.name)?"1920":"1080"):""}${field("Quality (0.1–1)","genericQuality","","number","0.9")}</div>`:"";
  const multiple=t.cat==="Files"||t.cat==="Image"||/merger|comparison tool|duplicate checker/i.test(t.name);
  return `<div class="dropzone"><strong>Select a file for ${t.name}</strong>File details and supported browser operations are handled on this device.<input id="genericFile" type="file" accept="${accept}"${multiple?" multiple":""}></div>${imageOptions}${t.cat==="Image"?`<img id="genericPreview" class="preview-image" alt="Selected image preview" hidden>`:""}<div class="btn-row">${button("Run tool","runGeneric")}${button("Copy result","copyGeneric","btn-secondary")}</div>${result()}<p class="subtle" id="genericStatus">Select one or more files to begin.</p>`;
 }
 return `${area("INPUT","genericInput",`Enter text for ${t.name}…`)}${/replacer|find and replace|text compare|diff checker/i.test(t.name)?`<div class="field-grid">${field("Find or compare text","genericFind")}${field("Replace with","genericReplace")}</div>`:""}${/qr code customizer/i.test(t.name)?`<div class="field-grid">${field("Foreground","qrForeground","","color","#171b2a")}${field("Background","qrBackground","","color","#ffffff")}${field("Size (px)","qrSize","","number","240")}</div>`:""}<div class="btn-row">${button("Run tool","runGeneric")}${button("Copy result","copyGeneric","btn-secondary")}</div>${/qr code customizer|text to qr code|wifi qr code|vcard qr code|email qr code|phone qr code|url qr code/i.test(t.name)?`<div id="genericQrOutput" style="display:grid;place-items:center;padding:16px"></div>`:""}${result()}<p class="subtle" id="genericStatus">Your input is processed locally in this browser.</p>`;
}
function md5Hex(value){
 const bytes=value instanceof Uint8Array?value:new TextEncoder().encode(value),padded=new Uint8Array(Math.ceil((bytes.length+9)/64)*64);
 padded.set(bytes);padded[bytes.length]=0x80;
 const view=new DataView(padded.buffer),bitLength=bytes.length*8;
 view.setUint32(padded.length-8,bitLength>>>0,true);view.setUint32(padded.length-4,Math.floor(bitLength/4294967296),true);
 const shifts=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21],constants=Array.from({length:64},(_,index)=>Math.floor(Math.abs(Math.sin(index+1))*4294967296)>>>0);
 let state=[0x67452301|0,0xefcdab89|0,0x98badcfe|0,0x10325476];
 for(let offset=0;offset<padded.length;offset+=64){
  const words=Array.from({length:16},(_,index)=>view.getInt32(offset+index*4,true)),[initialA,initialB,initialC,initialD]=state;
  let a=initialA,b=initialB,c=initialC,d=initialD;
  for(let index=0;index<64;index++){
   let f,g,shift;
   if(index<16){f=(b&c)|(~b&d);g=index;shift=shifts[index%4]}
   else if(index<32){f=(d&b)|(~d&c);g=(5*index+1)%16;shift=shifts[4+index%4]}
   else if(index<48){f=b^c^d;g=(3*index+5)%16;shift=shifts[8+index%4]}
   else{f=c^(b|~d);g=(7*index)%16;shift=shifts[12+index%4]}
   const sum=(a+f+constants[index]+words[g])|0,rotated=(sum<<shift)|(sum>>>(32-shift));
   [a,d,c,b]=[d,c,b,(b+rotated)|0];
  }
  state=[(initialA+a)|0,(initialB+b)|0,(initialC+c)|0,(initialD+d)|0];
 }
 return state.map(word=>[word&255,(word>>>8)&255,(word>>>16)&255,(word>>>24)&255].map(byte=>byte.toString(16).padStart(2,"0")).join("")).join("");
}
function genericTextResult(t,text){
 const name=t.name.toLowerCase();
 if(/word counter|word count checker/.test(name))return `Words: ${text.trim()?text.trim().split(/\s+/).length:0}`;
 if(/character counter/.test(name))return `Characters: ${text.length} · Without spaces: ${text.replace(/\s/g,"").length}`;
 if(/sentence counter/.test(name))return `Sentences: ${(text.match(/[.!?]+/g)||[]).length}`;
 if(/paragraph counter/.test(name))return `Paragraphs: ${text.trim()?text.trim().split(/\n\s*\n/).length:0}`;
 if(/line counter/.test(name))return `Lines: ${text?text.split(/\r?\n/).length:0}`;
 if(/uppercase to lowercase/.test(name))return text.toLowerCase();
 if(/lowercase to uppercase/.test(name))return text.toUpperCase();
 if(/title case/.test(name))return text.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase());
 if(/sentence case/.test(name))return text.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g,c=>c.toUpperCase());
 if(/text reverser/.test(name))return [...text].reverse().join("");
 if(/text sorter/.test(name))return text.split(/\r?\n/).sort((a,b)=>a.localeCompare(b)).join("\n");
 if(/duplicate line remover/.test(name))return [...new Set(text.split(/\r?\n/))].join("\n");
 if(/extra space remover/.test(name))return text.replace(/[ \t]{2,}/g," ").trim();
 if(/empty line remover/.test(name))return text.split(/\r?\n/).filter(line=>line.trim()).join("\n");
 if(/line break remover/.test(name))return text.replace(/\s*\r?\n\s*/g," ");
 if(/text repeater/.test(name))return text.repeat(5);
 if(/text replacer|find and replace/.test(name))return text.split($("#genericFind").value).join($("#genericReplace").value);
 if(/text diff checker|text compare/.test(name))return text===$("#genericFind").value?"Texts match.":"Texts differ.";
 if(/slug generator/.test(name))return text.trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 if(/text to slug/.test(name))return text.trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 if(/slug to text/.test(name))return text.replace(/[-_]+/g," ").replace(/\s+/g," ").trim();
 if(/remove emojis from text/.test(name))return text.replace(/\p{Extended_Pictographic}/gu,"");
 if(/remove special characters/.test(name))return text.replace(/[^\p{L}\p{N}\s]/gu,"");
 if(/remove numbers from text/.test(name))return text.replace(/\d+/g,"");
 if(/extract emails from text/.test(name))return [...new Set(text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)||[])].join("\n");
 if(/extract urls from text/.test(name))return [...new Set(text.match(/https?:\/\/[^\s"'<>]+/g)||[])].join("\n");
 if(/extract phone numbers from text/.test(name))return [...new Set(text.match(/(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{4}/g)||[])].join("\n");
 if(/text line numbering/.test(name))return text.split(/\r?\n/).map((line,index)=>`${index+1}. ${line}`).join("\n");
 if(/text padding generator/.test(name))return text.split(/\r?\n/).map(line=>line.padStart(20," ")).join("\n");
 if(/text truncator/.test(name))return text.length>160?`${text.slice(0,157)}...`:text;
 if(/text to binary|binary code translator/.test(name))return [...text].map(char=>char.codePointAt(0).toString(2).padStart(8,"0")).join(" ");
 if(/binary to text/.test(name)){try{return text.trim().split(/\s+/).map(bits=>String.fromCodePoint(parseInt(bits,2))).join("")}catch(e){throw new Error("Enter binary bytes separated by spaces.")}}
 if(/text to hex/.test(name))return [...new TextEncoder().encode(text)].map(byte=>byte.toString(16).padStart(2,"0")).join(" ");
 if(/hex to text/.test(name)){const bytes=text.trim().split(/\s+/).map(value=>parseInt(value,16));if(bytes.some(Number.isNaN))throw new Error("Enter hexadecimal bytes separated by spaces.");return new TextDecoder().decode(new Uint8Array(bytes))}
 if(/text deduplicator|duplicate word remover/.test(name))return [...new Set(text.split(/(\s+)/).filter((part,index)=>index%2===0))].join(" ");
 if(/text alphabetizer|text sorter/.test(name))return text.split(/\r?\n/).sort((a,b)=>a.localeCompare(b)).join("\n");
 if(/word frequency counter/.test(name)){const counts={};(text.toLowerCase().match(/[\p{L}\p{N}']+/gu)||[]).forEach(word=>counts[word]=(counts[word]||0)+1);return Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([word,count])=>`${word}: ${count}`).join("\n")}
 if(/reading time calculator/.test(name)||/speaking time calculator/.test(name)){const words=text.trim()?text.trim().split(/\s+/).length:0,rate=/speaking/.test(name)?130:200;return `${Math.ceil(words/rate)} minute(s) · ${words} words`}
 if(/csv cleaner/.test(name))return text.split(/\r?\n/).map(line=>line.split(",").map(cell=>cell.trim().replace(/^"|"$/g,"")).join(",")).join("\n");
 if(/csv duplicate remover/.test(name))return [...new Set(text.split(/\r?\n/))].join("\n");
 if(/csv to tsv/.test(name))return text.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g,"\t");
 if(/tsv to csv/.test(name))return text.replace(/\t/g,",");
 if(/csv to text/.test(name))return text.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g,"\t");
 if(/text to csv/.test(name))return text.split(/\r?\n/).map(line=>line.split("\t").map(value=>`"${value.replace(/"/g,'""')}"`).join(",")).join("\n");
 if(/srt to vtt/.test(name))return `WEBVTT\n\n${text.replace(/^\uFEFF/,"").replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/gm,"$1.$2")}`;
 if(/vtt to srt/.test(name)){let cue=0;return text.replace(/^WEBVTT[^\n]*\n?/i,"").trim().replace(/(\d{2}:\d{2}:\d{2})\.(\d{3})/gm,"$1,$2").split(/\n\s*\n/).map(block=>{if(!/^\d{2}:\d{2}:\d{2},\d{3}\s+-->/.test(block))return"";return `${++cue}\n${block}`}).filter(Boolean).join("\n\n")}
 if(/html to text/.test(name))return text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
 if(/html tag counter/.test(name)){const tags=text.match(/<\/?[a-z][^>]*>/gi)||[];return `HTML tags: ${tags.length}\nUnique tag types: ${new Set(tags.map(tag=>tag.match(/^<\/?([a-z]+)/i)?.[1]?.toLowerCase()).filter(Boolean)).size}`}
 if(/html entity encoder|html entity converter/.test(name))return text.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 if(/html entity decoder/.test(name)){const el=document.createElement("textarea");el.innerHTML=text;return el.value}
 if(/text cleaner/.test(name))return text.replace(/\r/g,"").replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
 if(/repeated character remover/.test(name))return text.replace(/(.)\1+/gu,"$1");
 if(/alternating case converter/.test(name))return [...text].map((char,index)=>index%2?char.toLowerCase():char.toUpperCase()).join("");
 if(/text randomizer/.test(name)){const chars=[...text];for(let i=chars.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[chars[i],chars[j]]=[chars[j],chars[i]]}return chars.join("")}
 if(/text combiner/.test(name))return text.split(/\r?\n/).filter(Boolean).join(" ");
 if(/text splitter/.test(name))return text.split(/\s+/).filter(Boolean).join("\n");
 if(/line break converter/.test(name))return text.replace(/\r?\n/g,"<br>");
 if(/tab to space converter/.test(name))return text.replace(/\t/g,"    ");
 if(/space to tab converter/.test(name))return text.replace(/ {4}/g,"\t");
 if(/html to markdown/.test(name))return text.replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi,(_,heading)=>`# ${heading}\n`).replace(/<strong[^>]*>(.*?)<\/strong>|<b[^>]*>(.*?)<\/b>/gi,"**$1$2**").replace(/<em[^>]*>(.*?)<\/em>|<i[^>]*>(.*?)<\/i>/gi,"*$1$2*").replace(/<[^>]+>/g,"").trim();
 if(/markdown to html/.test(name)){const escaped=text.replace(/[&<>]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[char]));return escaped.split(/\r?\n/).map(line=>line.startsWith("# ")?`<h1>${line.slice(2)}</h1>`:line?`<p>${line}</p>`:"").join("\n")}
 if(/markdown table generator/.test(name)){const rows=text.split(/\r?\n/).map(line=>line.split("\t"));if(!rows.length)return"";return `| ${rows[0].join(" | ")} |\n| ${rows[0].map(()=> "---").join(" | ")} |\n${rows.slice(1).map(row=>`| ${row.join(" | ")} |`).join("\n")}`}
 if(/csv to html table/.test(name)){const rows=text.trim().split(/\r?\n/).map(line=>line.split(","));return `<table>${rows.map((row,index)=>`<tr>${row.map(cell=>index===0?`<th>${escapeHtml(cell)}</th>`:`<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</table>`}
 if(/xml formatter/.test(name))return text.replace(/>\s*</g,">\n<").trim();
 if(/yaml formatter/.test(name))return text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).join("\n");
 if(/website color extractor|html color code finder/.test(name))return [...new Set(text.match(/#[0-9a-f]{3,8}\b/gi)||[])].join("\n")||"No HEX colour codes found.";
 if(/px to rem|rem to px|px to em|em to px/.test(name)){const value=Number.parseFloat(text);if(!Number.isFinite(value))throw new Error("Enter a numeric CSS length.");const scale=/em/.test(name)?16:16,result=/to rem/.test(name)||/to em/.test(name)?value/scale:value*scale;return `${result} ${/to rem/.test(name)?"rem":/to em/.test(name)?"em":"px"}`}
 if(/hex to rgb|html color code finder/.test(name)){const match=text.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!match)throw new Error("Enter a 3- or 6-digit HEX colour.");const hex=match[1].length===3?[...match[1]].map(char=>char+char).join(""):match[1],rgb=hex.match(/../g).map(value=>parseInt(value,16));return `rgb(${rgb.join(", ")})`}
 if(/rgb to hex/.test(name)){const values=text.match(/\d+(?:\.\d+)?/g)?.slice(0,3).map(Number);if(!values||values.length!==3||values.some(value=>value>255))throw new Error("Enter RGB values like 255, 0, 128.");return "#"+values.map(value=>Math.round(value).toString(16).padStart(2,"0")).join("").toUpperCase()}
 if(/rgb to hsl/.test(name)){const values=text.match(/\d+(?:\.\d+)?/g)?.slice(0,3).map(value=>Number(value)/255);if(!values||values.length!==3||values.some(value=>value>1))throw new Error("Enter RGB values like 255, 0, 128.");const max=Math.max(...values),min=Math.min(...values),delta=max-min,l=(max+min)/2;let h=0,s=0;if(delta){s=delta/(1-Math.abs(2*l-1));switch(max){case values[0]:h=((values[1]-values[2])/delta)%6;break;case values[1]:h=(values[2]-values[0])/delta+2;break;default:h=(values[0]-values[1])/delta+4}h=Math.round(h*60);if(h<0)h+=360}return `hsl(${h}, ${Math.round(s*100)}%, ${Math.round(l*100)}%)`}
 if(/hsl to rgb/.test(name)){const values=text.match(/-?\d+(?:\.\d+)?/g)?.slice(0,3).map(Number);if(!values||values.length!==3)throw new Error("Enter HSL values like 210, 50, 40.");const [h,s0,l0]=values,s=s0/100,l=l0/100,c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,parts=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return `rgb(${parts.map(value=>Math.round((value+m)*255)).join(", ")})`}
 if(/strikethrough text generator/.test(name))return [...text].map(char=>char+"\u0336").join("");
 if(/fancy text generator/.test(name))return [...text].map(char=>/[a-z]/i.test(char)?String.fromCodePoint(char.toLowerCase().charCodeAt(0)-97+0x1d5d4):char).join("");
 if(/small text generator/.test(name))return [...text].map(char=>/[a-z]/i.test(char)?String.fromCodePoint(char.toLowerCase().charCodeAt(0)-97+0x1d00):char).join("");
 if(/lorem ipsum generator/.test(name)){const sentence="Lorem ipsum dolor sit amet, consectetur adipiscing elit.";return Array.from({length:Math.max(1,Math.min(20,Number(text)||3))},()=>sentence).join("\n\n")}
 if(/password strength checker/.test(name)){const score=[text.length>=12,/[a-z]/.test(text),/[A-Z]/.test(text),/\d/.test(text),/[^A-Za-z0-9]/.test(text)].filter(Boolean).length;return `Strength: ${["Very weak","Weak","Fair","Good","Strong","Very strong"][score]} (${score}/5 checks)`}
 if(/color code converter/.test(name)){const match=text.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!match)throw new Error("Enter a 3- or 6-digit HEX colour.");const hex=match[1].length===3?[...match[1]].map(char=>char+char).join(""):match[1],rgb=hex.match(/../g).map(value=>parseInt(value,16));return `HEX: #${hex.toUpperCase()}\nRGB: rgb(${rgb.join(", ")})`}
 if(/unicode converter|ascii converter/.test(name))return [...text].map(char=>`${char} U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4,"0")}`).join("\n");
 if(/morse code (converter|translator)/.test(name)){const codes={a:".-",b:"-...",c:"-.-.",d:"-..",e:".",f:"..-.",g:"--.",h:"....",i:"..",j:".---",k:"-.-",l:".-..",m:"--",n:"-.",o:"---",p:".--.",q:"--.-",r:".-.",s:"...",t:"-",u:"..-",v:"...-",w:".--",x:"-..-",y:"-.--",z:"--..","0":"-----","1":".----","2":"..---","3":"...--","4":"....-","5":".....","6":"-....","7":"--...","8":"---..","9":"----."},reverse=Object.fromEntries(Object.entries(codes).map(([char,code])=>[code,char]));return /^[.\-/\s]+$/.test(text.trim())?text.trim().split(/\s*\/\s*/).map(word=>word.split(/\s+/).map(code=>reverse[code]||"?").join("")).join(" "):text.toLowerCase().split("").map(char=>char===" "||char==="\n"?"/":codes[char]||"").filter(Boolean).join(" ")}
 if(/username generator/.test(name))return `${text.toLowerCase().replace(/[^a-z0-9]+/g,"")||"user"}${Math.floor(100+Math.random()*900)}`;
 if(/random name generator/.test(name)){const first=["Aarav","Isha","Maya","Noah","Sam","Riya"],last=["Shah","Patel","Singh","Kim","Rao","Khan"];return `${first[Math.floor(Math.random()*first.length)]} ${last[Math.floor(Math.random()*last.length)]}`}
 if(/hashtag generator/.test(name))return [...new Set(text.toLowerCase().match(/[a-z0-9]+/g)||[])].map(word=>`#${word}`).join(" ");
 if(/html minifier|css minifier|javascript minifier|sql minifier|code minifier/.test(name))return text.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ").replace(/\s*([{}:;,])\s*/g,"$1").trim();
 if(/html formatter|css formatter|javascript formatter|sql formatter|code beautifier/.test(name))return text.replace(/>\s*</g,">\n<").replace(/;\s*/g,";\n").replace(/\{\s*/g,"{\n  ").replace(/\s*\}/g,"\n}");
 if(/url encoder/.test(name))return encodeURIComponent(text);
 if(/url decoder/.test(name)){try{return decodeURIComponent(text)}catch(e){throw new Error("The input contains invalid URL encoding.")}}
 if(/base64 encoder/.test(name))return btoa(unescape(encodeURIComponent(text)));
 if(/base64 decoder/.test(name)){try{return decodeURIComponent(escape(atob(text.trim())))}catch(e){throw new Error("Enter valid Base64 text.")}}
 if(/base64 to image|data uri to image/.test(name))return"ASYNC_IMAGE";
 if(/html encoder/.test(name))return text.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 if(/html decoder/.test(name)){const el=document.createElement("textarea");el.innerHTML=text;return el.value}
 if(/json formatter|json beautifier|json minifier|json validator/.test(name)){let value;try{value=JSON.parse(text)}catch(e){throw new Error(`Invalid JSON: ${e.message}`)}return /validator/.test(name)?"Valid JSON":JSON.stringify(value,/minifier/.test(name)?null:2)}
 if(/json to csv/.test(name)){const rows=JSON.parse(text);if(!Array.isArray(rows)||!rows.every(row=>row&&typeof row==="object"))throw new Error("Enter a JSON array of objects.");const keys=[...new Set(rows.flatMap(row=>Object.keys(row)))];return [keys.join(","),...rows.map(row=>keys.map(key=>JSON.stringify(row[key]??"")).join(","))].join("\n")}
 if(/json to xml/.test(name)){const value=JSON.parse(text);return `<root>${Object.entries(value).map(([key,val])=>`<${key}>${String(val)}</${key}>`).join("")}</root>`}
 if(/csv to json/.test(name)){const [head,...lines]=text.trim().split(/\r?\n/),keys=head.split(",");return JSON.stringify(lines.map(line=>Object.fromEntries(line.split(",").map((value,index)=>[keys[index],value]))),null,2)}
 if(/md5 generator|md5 checksum calculator/.test(name))return"ASYNC_MD5";
 if(/sha256|sha512|hash generator/.test(name))return"ASYNC_HASH";
 if(/uuid generator|guid generator/.test(name))return crypto.randomUUID();
 if(/random number generator/.test(name))return String(Math.floor(Math.random()*1000000));
 if(/random password generator/.test(name)){const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";return Array.from({length:20},()=>chars[crypto.getRandomValues(new Uint32Array(1))[0]%chars.length]).join("")}
 if(/random emoji generator|emoji picker|emoji search/.test(name)){const emojis=["😀","🚀","🎨","🌈","✨","🎉","💡","📚","🧩","🌿","🔥","💜","✅","🎯","☕"];return /search/.test(name)?emojis.filter(emoji=>text&&emoji.includes(text)).join(" ")||"Try an emoji character to search for.":emojis[Math.floor(Math.random()*emojis.length)]}
 if(/random quote generator/.test(name)){const quotes=["Small steps still move you forward.","Make room for the work that matters.","Progress is built one useful choice at a time.","Start where you are; improve as you go."];return quotes[Math.floor(Math.random()*quotes.length)]}
 if(/random color generator|color picker/.test(name))return"#"+Math.floor(Math.random()*16777215).toString(16).padStart(6,"0");
 if(/user agent viewer/.test(name))return navigator.userAgent;
 if(/http header formatter/.test(name)){const headers=Object.fromEntries(text.split(/\r?\n/).filter(Boolean).map(line=>{const index=line.indexOf(":");return index<0?[line.trim(),""]:[line.slice(0,index).trim(),line.slice(index+1).trim()]}));return JSON.stringify(headers,null,2)}
 if(/regex generator/.test(name))return text.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 if(/css gradient generator/.test(name)){const colors=text.match(/#[0-9a-f]{3,8}\b/gi)||["#80d9bd","#b5a7ff"];return `background: linear-gradient(135deg, ${colors.slice(0,2).join(", ")});`}
 if(/css box shadow generator/.test(name))return "box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);";
 if(/glassmorphism generator/.test(name))return "background: rgba(255, 255, 255, 0.12);\nbackdrop-filter: blur(12px);\nborder: 1px solid rgba(255, 255, 255, 0.2);";
 if(/neumorphism generator/.test(name))return "box-shadow: 8px 8px 16px #c8cbd0, -8px -8px 16px #ffffff;";
 if(/color palette generator|color scheme generator/.test(name)){const hex=text.trim().replace("#","");if(!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex))throw new Error("Enter a 3- or 6-digit HEX colour.");const full=hex.length===3?[...hex].map(char=>char+char).join(""):hex,base=full.match(/../g).map(value=>parseInt(value,16));return [-36,-18,0,18,36].map(offset=>"#"+base.map(value=>Math.max(0,Math.min(255,value+offset)).toString(16).padStart(2,"0")).join("")).join("\n")}
 if(/url shortener/.test(name)){try{const url=new URL(text);return `Local short link: ${location.origin}${location.pathname}#${btoa(url.href).replace(/[+/=]/g,"").slice(0,10)}`}catch(e){throw new Error("Enter a valid complete URL.")}}
 if(/url expander|http status checker|redirect checker/.test(name))return"ASYNC_URL_CHECK";
 if(/link extractor/.test(name))return [...new Set(text.match(/https?:\/\/[^\s"'<>]+/g)||[])].join("\n")||"No links found.";
 if(/json to typescript|javascript object viewer|javascript array explorer|json tree viewer/.test(name)){const value=JSON.parse(text);if(/typescript/.test(name)){const typeOf=item=>item===null?"null":Array.isArray(item)?"unknown[]":typeof item==="object"?"object":typeof item;const sample=Array.isArray(value)?value[0]||{}:value;return `interface Root {\n${Object.entries(sample).map(([key,item])=>`  ${key}: ${typeOf(item)};`).join("\n")}\n}`}return JSON.stringify(value,null,2)}
 if(/json to java class/.test(name)){const value=JSON.parse(text);return `public class Generated {\n${Object.entries(value).map(([key,item])=>`  private ${item===null?"Object":Array.isArray(item)?"List<Object>":typeof item==="number"?(Number.isInteger(item)?"int":"double"):typeof item==="boolean"?"boolean":typeof item==="object"?"Object":"String"} ${key};`).join("\n")}\n}`}
 if(/json path tester/.test(name)){const value=JSON.parse(text);const path=$("#genericFind").value.trim().replace(/^\$\.?/,"");return JSON.stringify(path?path.split(".").reduce((current,key)=>current?.[key],value):value,null,2)}
 if(/binary to decimal|decimal to binary|hex to decimal|decimal to hex|octal to decimal|decimal to octal/.test(name)){const match=name.match(/(binary|hex|octal|decimal) to (binary|hex|octal|decimal)/),bases={binary:2,octal:8,decimal:10,hex:16},sourceBase=bases[match[1]],targetBase=bases[match[2]],number=parseInt(text.trim().replace(/^0x/i,""),sourceBase);if(!Number.isFinite(number))throw new Error("Enter a valid number for the selected base.");return number.toString(targetBase).toUpperCase()}
 if(/number system converter/.test(name)){const [value,base]=text.trim().split(/\s+/),parsed=parseInt(value,Number(base)||10);if(!Number.isFinite(parsed))throw new Error("Enter a value and its base, for example: 1010 2.");return `Binary: ${parsed.toString(2)}\nOctal: ${parsed.toString(8)}\nDecimal: ${parsed}\nHex: ${parsed.toString(16).toUpperCase()}`}
 if(/leap year checker/.test(name)){const year=Number(text.trim()),isLeap=year%4===0&&(year%100!==0||year%400===0);if(!Number.isInteger(year)||year<1)throw new Error("Enter a valid year.");return `${year} is ${isLeap?"":"not "}a leap year.`}
 if(/week number calculator/.test(name)){const date=new Date(text.trim());if(Number.isNaN(date.getTime()))throw new Error("Enter a valid date.");const day=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));day.setUTCDate(day.getUTCDate()+4-(day.getUTCDay()||7));const yearStart=new Date(Date.UTC(day.getUTCFullYear(),0,1));return `Week ${Math.ceil((((day-yearStart)/86400000)+1)/7)} of ${day.getUTCFullYear()}`}
 if(/date difference calculator|age difference calculator/.test(name)){const dates=text.split(/[,\n]/).map(value=>new Date(value.trim()));if(dates.length<2||dates.some(date=>Number.isNaN(date.getTime())))throw new Error("Enter two valid dates separated by a comma or newline.");return `${Math.abs(Math.round((dates[1]-dates[0])/86400000))} days apart`}
 if(/roman numeral (converter|generator)/.test(name)){const value=text.trim().toUpperCase(),roman=[["M",1000],["CM",900],["D",500],["CD",400],["C",100],["XC",90],["L",50],["XL",40],["X",10],["IX",9],["V",5],["IV",4],["I",1]];if(/^\d+$/.test(value)){let number=Number(value),out="";if(number<1||number>3999)throw new Error("Enter a whole number from 1 to 3999.");for(const [symbol,amount] of roman)while(number>=amount){out+=symbol;number-=amount}return out}let total=0;for(let i=0;i<value.length;i++){const current=roman.find(item=>item[0]===value[i])?.[1]||0,next=roman.find(item=>item[0]===value[i+1])?.[1]||0;total+=current<next?-current:current}return total?String(total):"Enter a Roman numeral or a number from 1 to 3999."}
 if(/average calculator|median calculator|standard deviation calculator|fraction calculator|ratio calculator|probability calculator|unit price calculator/.test(name)){const numbers=(text.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);if(!numbers.length)throw new Error("Enter numbers separated by commas.");if(/average/.test(name))return String(numbers.reduce((sum,value)=>sum+value,0)/numbers.length);if(/median/.test(name)){numbers.sort((a,b)=>a-b);return String(numbers.length%2?numbers[(numbers.length-1)/2]:(numbers[numbers.length/2-1]+numbers[numbers.length/2])/2)}if(/standard deviation/.test(name)){const mean=numbers.reduce((sum,value)=>sum+value,0)/numbers.length;return String(Math.sqrt(numbers.reduce((sum,value)=>sum+(value-mean)**2,0)/numbers.length))}if(/ratio/.test(name))return numbers.join(" : ");return String(numbers[0]/(numbers[1]||1))}
 if(/percentage (increase|decrease) calculator/.test(name)){const [value,percent]=(text.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);if(!Number.isFinite(value)||!Number.isFinite(percent))throw new Error("Enter a value and percentage, separated by a comma.");const direction=/increase/.test(name)?1:-1;return String(value*(1+direction*percent/100))}
 if(/scientific notation converter/.test(name)){const value=Number(text.trim());if(!Number.isFinite(value))throw new Error("Enter a valid number.");return value.toExponential()}
 if(/number to words converter/.test(name)){const number=Number(text.trim());if(!Number.isInteger(number)||Math.abs(number)>999999)throw new Error("Enter a whole number between -999,999 and 999,999.");if(number===0)return"zero";const ones=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"],tens=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"],words=n=>n<20?ones[n]:n<100?`${tens[Math.floor(n/10)]}${n%10?`-${ones[n%10]}`:""}`:n<1000?`${ones[Math.floor(n/100)]} hundred${n%100?` ${words(n%100)}`:""}`:`${words(Math.floor(n/1000))} thousand${n%1000?` ${words(n%1000)}`:""}`;return `${number<0?"minus ":""}${words(Math.abs(number))}`}
 if(/color contrast checker/.test(name)){const colors=text.match(/#?[0-9a-f]{6}\b/gi);if(!colors||colors.length<2)throw new Error("Enter two 6-digit HEX colours separated by a comma.");const luminance=color=>{const rgb=color.replace("#","").match(/../g).map(value=>parseInt(value,16)/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]},[a,b]=colors.map(luminance),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);return `Contrast ratio: ${ratio.toFixed(2)}:1\nWCAG AA normal text: ${ratio>=4.5?"Pass":"Fail"}`}
 if(/css unit converter/.test(name)){const match=text.trim().match(/^(-?\d+(?:\.\d+)?)\s*(px|rem|em|pt|in|cm|mm)\s*(?:to\s*)?(px|rem|em|pt|in|cm|mm)$/i);if(!match)throw new Error("Enter a value and units, for example: 16 px to rem.");const [,raw,from,to]=match,value=Number(raw),pxFactors={px:1,rem:16,em:16,pt:96/72,in:96,cm:96/2.54,mm:96/25.4};return `${(value*pxFactors[from.toLowerCase()]/pxFactors[to.toLowerCase()]).toFixed(4)} ${to}`}
 if(/color mixer/.test(name)){const colors=text.match(/#?[0-9a-f]{6}\b/gi);if(!colors||colors.length<2)throw new Error("Enter two 6-digit HEX colours separated by a comma.");const rgb=colors.slice(0,2).map(color=>color.replace("#","").match(/../g).map(value=>parseInt(value,16))),mixed=rgb[0].map((value,index)=>Math.round((value+rgb[1][index])/2));return "#"+mixed.map(value=>value.toString(16).padStart(2,"0")).join("").toUpperCase()}
 if(/color shades generator|color tints generator/.test(name)){const match=text.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!match)throw new Error("Enter a 3- or 6-digit HEX colour.");const hex=match[1].length===3?[...match[1]].map(char=>char+char).join(""):match[1],rgb=hex.match(/../g).map(value=>parseInt(value,16));return [.2,.4,.6,.8].map(amount=>"#"+rgb.map(value=>Math.round(/tints/.test(name)?value+(255-value)*amount:value*(1-amount)).toString(16).padStart(2,"0")).join("").toUpperCase()).join("\n")}
 if(/color converter/.test(name))return genericTextResult({name:"HEX to RGB",cat:t.cat},text);
 if(/color name finder/.test(name)){const hex=text.trim().toLowerCase(),names={"#000000":"Black","#ffffff":"White","#ff0000":"Red","#00ff00":"Lime","#0000ff":"Blue","#ffff00":"Yellow","#ff00ff":"Magenta","#00ffff":"Cyan","#808080":"Gray","#ffa500":"Orange"};return names[hex]||"No exact match in the built-in color-name list."}
 if(t.cat==="Numbers"){
  if(!/^[\d+\-*/().%\s]+$/.test(text))throw new Error("Enter a numeric expression using +, -, *, /, %, and parentheses.");
  const value=Function(`"use strict";return (${text})`)();if(!Number.isFinite(value))throw new Error("This calculation did not produce a finite number.");return String(value);
 }
 if(/generator|maker|builder/.test(name))return `${t.name}\n\n${text.trim()||"Enter your own text to generate a starter result."}`;
 return text;
}
function videoFrame(file,seconds){
 return new Promise((resolve,reject)=>{
  const video=document.createElement("video"),url=URL.createObjectURL(file);
  const cleanup=()=>{URL.revokeObjectURL(url);video.removeAttribute("src");video.load()};
  let finished=false;
  const capture=()=>{if(finished)return;finished=true;const canvas=document.createElement("canvas");canvas.width=video.videoWidth;canvas.height=video.videoHeight;const context=canvas.getContext("2d");if(!context){cleanup();reject(new Error("Canvas is unavailable in this browser."));return}context.drawImage(video,0,0);canvasToBlob(canvas,"image/png").then(blob=>{cleanup();resolve(blob)},error=>{cleanup();reject(error)})};
  video.muted=true;video.preload="metadata";
  video.onerror=()=>{cleanup();reject(new Error("This video format cannot be decoded by the browser."))};
  video.onloadedmetadata=()=>{const target=Math.min(Math.max(0,seconds),Math.max(0,video.duration-.05));if(target===0)video.onloadeddata=capture;else video.currentTime=target};
  video.onseeked=capture;
  video.src=url;
 });
}
async function decodeAudioFile(file){
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)throw new Error("Web Audio is not supported in this browser.");
 const context=new AudioContextClass();
 try{return await context.decodeAudioData(await file.arrayBuffer())}finally{await context.close()}
}
async function wireGenericTool(t){
 const input=$("#genericFile"),run=$("#runGeneric"),status=$("#genericStatus");
 if(input){
  const preview=$("#genericPreview");
  $("#copyGeneric").onclick=()=>copyText($("#resultBox").textContent);
  input.onchange=()=>{const files=[...input.files];if(status)status.textContent=files.length?`${files.length} file${files.length===1?"":"s"} selected.`:"No file selected.";if(preview&&files[0]){preview.src=URL.createObjectURL(files[0]);preview.hidden=false}};
  run.onclick=async()=>{
   const files=[...input.files];if(!files.length){toast("Choose a file first.","error");return}
   try{
    const details=files.map(file=>`${file.name}\nType: ${file.type||"unknown"}\nSize: ${(file.size/1024).toFixed(1)} KB\nModified: ${new Date(file.lastModified).toLocaleString()}`);
    if(/qr code scanner|qr code reader|barcode reader/i.test(t.name)){if(!("BarcodeDetector" in window))throw new Error("This browser does not support built-in QR/barcode scanning.");const detector=new BarcodeDetector(),bitmap=await createImageBitmap(files[0]),codes=await detector.detect(bitmap);bitmap.close();setResult(codes.length?codes.map(code=>`${code.format}: ${code.rawValue}`).join("\n"):"No QR code or barcode was found.");return}
    if(/metadata viewer|file size|file type|file extension|mime type|format detector|exif data viewer/i.test(t.name)){setResult(details.join("\n\n"));if(status)status.textContent="File information is ready.";return}
    if(/hash checker|file hash checker|file hash calculator|file checksum calculator|sha256 checksum calculator|sha512 checksum calculator|md5 checksum calculator|hash generator/i.test(t.name)){const data=new Uint8Array(await files[0].arrayBuffer());if(/md5/.test(t.name.toLowerCase()))setResult(md5Hex(data));else{const algorithm=/sha512/.test(t.name.toLowerCase())?"SHA-512":"SHA-256",hash=await crypto.subtle.digest(algorithm,data);setResult([...new Uint8Array(hash)].map(byte=>byte.toString(16).padStart(2,"0")).join(""))}return}
    if(/base64|data uri/.test(t.name)){setResult(await readAsDataUrl(files[0]));return}
    if(/file comparison tool/.test(t.name)){if(files.length<2)throw new Error("Choose two files to compare.");const [first,second]=await Promise.all(files.slice(0,2).map(file=>file.arrayBuffer()));const equal=first.byteLength===second.byteLength&&new Uint8Array(first).every((byte,index)=>byte===new Uint8Array(second)[index]);setResult(equal?"Files are identical.":"Files differ.");return}
    if(/text file merger/.test(t.name)){const contents=await Promise.all(files.map(file=>file.text()));downloadBlob(new Blob(contents,{type:"text/plain"}),"merged-text.txt");setResult(`Merged ${files.length} text files.`);return}
    if(/file content viewer|file previewer/.test(t.name)){const file=files[0];if(file.type.startsWith("image/")&&preview){preview.src=URL.createObjectURL(file);preview.hidden=false;setResult(`Previewing ${file.name}.`)}else setResult((await file.text()).slice(0,20000));return}
    if(/file encoding detector/.test(t.name)){const bytes=new Uint8Array(await files[0].arrayBuffer()),encoding=bytes[0]===0xff&&bytes[1]===0xfe?"UTF-16 LE":bytes[0]===0xfe&&bytes[1]===0xff?"UTF-16 BE":bytes[0]===0xef&&bytes[1]===0xbb&&bytes[2]===0xbf?"UTF-8 with BOM":"UTF-8 (no BOM)";try{new TextDecoder(encoding.startsWith("UTF-16")?encoding.toLowerCase().replace(" ","-"):"utf-8",{fatal:true}).decode(bytes);setResult(`Detected ${encoding}.`)}catch(e){setResult("Text is not valid UTF-8; encoding may be a legacy code page.")}return}
    if(/svg optimizer/.test(t.name)){const source=await files[0].text(),optimized=source.replace(/<!--[\s\S]*?-->/g,"").replace(/>\s+</g,"><").replace(/\s{2,}/g," ").trim();downloadBlob(new Blob([optimized],{type:"image/svg+xml"}),`${files[0].name.replace(/\.svg$/i,"")}-optimized.svg`);setResult(`Optimized ${files[0].name} (${source.length} → ${optimized.length} characters).`);return}
    if(/video thumbnail extractor/.test(t.name)){const blob=await videoFrame(files[0],1);downloadBlob(blob,`${files[0].name.replace(/\.[^.]+$/,"")}-thumbnail.png`);setResult("Video thumbnail extracted and downloaded.");return}
    if(/video to frames/.test(t.name)){const duration=await new Promise((resolve,reject)=>{const video=document.createElement("video"),url=URL.createObjectURL(files[0]);video.preload="metadata";video.onloadedmetadata=()=>{URL.revokeObjectURL(url);resolve(video.duration)};video.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("This video format cannot be decoded by the browser."))};video.src=url}),count=Math.min(20,Math.max(1,Math.ceil(duration)));for(let second=0;second<count;second++)downloadBlob(await videoFrame(files[0],second),`${files[0].name.replace(/\.[^.]+$/,"")}-frame-${String(second+1).padStart(2,"0")}.png`);setResult(`Extracted ${count} frame(s) at one-second intervals.`);return}
    if(/audio to waveform|audio waveform generator/.test(t.name)){const audio=await decodeAudioFile(files[0]),channel=audio.getChannelData(0),canvas=document.createElement("canvas");canvas.width=1200;canvas.height=300;const context=canvas.getContext("2d");if(!context)throw new Error("Canvas is unavailable in this browser.");context.strokeStyle="#80d9bd";context.beginPath();for(let x=0;x<canvas.width;x++){const start=Math.floor(x*channel.length/canvas.width),end=Math.max(start+1,Math.floor((x+1)*channel.length/canvas.width));let peak=0;for(let i=start;i<end;i++)peak=Math.max(peak,Math.abs(channel[i]));context.moveTo(x,canvas.height/2-peak*canvas.height*.45);context.lineTo(x,canvas.height/2+peak*canvas.height*.45)}context.stroke();downloadBlob(await canvasToBlob(canvas,"image/png"),"audio-waveform.png");setResult(`Waveform generated for ${audio.duration.toFixed(2)} seconds of audio.`);return}
    if(/audio silence detector/.test(t.name)){const audio=await decodeAudioFile(files[0]),channel=audio.getChannelData(0),windowSize=Math.max(1,Math.floor(audio.sampleRate*.1)),quiet=[];for(let start=0;start<channel.length;start+=windowSize){let energy=0;for(let i=start;i<Math.min(channel.length,start+windowSize);i++)energy+=channel[i]*channel[i];if(Math.sqrt(energy/Math.min(windowSize,channel.length-start))<.005)quiet.push((start/audio.sampleRate).toFixed(1))}setResult(`Quiet 100 ms windows below -46 dB: ${quiet.length}${quiet.length?`\nStarting at (seconds): ${quiet.slice(0,30).join(", ")}`:""}`);return}
    if(t.cat==="Image"){
     if(/dpi changer|image splitter|collage maker|image merger/i.test(t.name))throw new Error(`${t.name} requires image metadata or multi-image layout controls that are not included in this browser-only build.`);
     if(/gif (resizer|compressor|splitter|merger)/i.test(t.name))throw new Error("Animated GIF editing requires an animation codec that is not bundled here; this tool will not silently flatten your animation.");
     if(/svg optimizer/i.test(t.name)){const source=await files[0].text(),optimized=source.replace(/<!--[\s\S]*?-->/g,"").replace(/>\s+</g,"><").replace(/\s{2,}/g," ").trim();downloadBlob(new Blob([optimized],{type:"image/svg+xml"}),`${files[0].name.replace(/\.svg$/i,"")}-optimized.svg`);setResult(`Optimized ${files[0].name} (${source.length} → ${optimized.length} characters).`);return}
     if(/svg viewer/i.test(t.name)){if(!/\.svg$/i.test(files[0].name)&&files[0].type!=="image/svg+xml")throw new Error("Choose an SVG file to preview.");if(preview){preview.src=URL.createObjectURL(files[0]);preview.hidden=false}setResult(`Previewing ${files[0].name}.`);return}
     const file=files[0],image=await loadImageData(await readAsDataUrl(file)),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d"),name=t.name.toLowerCase();
     if(!ctx)throw new Error("Canvas is unavailable in this browser.");
     const resize=/resizer/i.test(t.name),width=resize?Math.max(1,Number($("#genericWidth")?.value)||image.naturalWidth):image.naturalWidth,height=resize?Math.max(1,Number($("#genericHeight")?.value)||image.naturalHeight):image.naturalHeight;
     canvas.width=width;canvas.height=height;
     if(/image aspect ratio (calculator|finder)/.test(name))return setResult(`${image.naturalWidth} × ${image.naturalHeight} · Ratio ${(image.naturalWidth/image.naturalHeight).toFixed(4)}`);
     if(/image pixel counter/.test(name))return setResult(`${image.naturalWidth*image.naturalHeight} pixels (${image.naturalWidth} × ${image.naturalHeight})`);
     if(/image dpi calculator/.test(name))return setResult(`Image dimensions: ${image.naturalWidth} × ${image.naturalHeight} pixels. DPI metadata is not exposed by the browser.`);
     if(/image color counter/.test(name)){ctx.drawImage(image,0,0,Math.min(100,image.naturalWidth),Math.min(100,image.naturalHeight));const pixels=ctx.getImageData(0,0,Math.min(100,image.naturalWidth),Math.min(100,image.naturalHeight)).data,colors=new Set();for(let i=0;i<pixels.length;i+=4)colors.add(`${pixels[i]},${pixels[i+1]},${pixels[i+2]}`);return setResult(`At least ${colors.size} different colors in a sample of ${pixels.length/4} pixels.`)}
     if(/image transparency checker/.test(name)){ctx.drawImage(image,0,0,Math.min(100,image.naturalWidth),Math.min(100,image.naturalHeight));const pixels=ctx.getImageData(0,0,Math.min(100,image.naturalWidth),Math.min(100,image.naturalHeight)).data;return setResult(pixels.some((_,index)=>index%4===3&&pixels[index]<255)?"Transparent pixels found.":"No transparent pixels found in the sampled image.")}
     if(/image duplicate checker/.test(name)){const signatures=await Promise.all(files.map(async candidate=>{const digest=await crypto.subtle.digest("SHA-256",await candidate.arrayBuffer());return `${candidate.size}:${[...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,"0")).join("")}`}));const duplicates=files.filter((candidate,index)=>signatures.indexOf(signatures[index])!==index);return setResult(duplicates.length?`Duplicate image files:\n${duplicates.map(candidate=>candidate.name).join("\n")}`:"No exact duplicate images found.")}
     if(/image color palette extractor/.test(name)){const sample=document.createElement("canvas"),sampleCtx=sample.getContext("2d");sample.width=50;sample.height=50;sampleCtx.drawImage(image,0,0,50,50);const pixels=sampleCtx.getImageData(0,0,50,50).data,counts={};for(let i=0;i<pixels.length;i+=16){const color=[pixels[i],pixels[i+1],pixels[i+2]].map(value=>Math.round(value/32)*32).map(value=>Math.min(255,value).toString(16).padStart(2,"0")).join("");counts[color]=(counts[color]||0)+1}return setResult(Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([color,count])=>`#${color.toUpperCase()} · ${count}`).join("\n"))}
     if(/image to favicon/.test(name)){canvas.width=64;canvas.height=64}
     if(/to svg/.test(name))throw new Error("Raster-to-SVG vector tracing is not available in the browser's built-in image APIs.");
     if(/to pdf/.test(name))throw new Error("PDF creation requires a PDF library that is not bundled in this site.");
     if(/image color picker/.test(name)){ctx.drawImage(image,0,0);const rgba=ctx.getImageData(Math.floor(canvas.width/2),Math.floor(canvas.height/2),1,1).data;setResult(`Center pixel: #${[...rgba].slice(0,3).map(value=>value.toString(16).padStart(2,"0")).join("").toUpperCase()} · RGBA(${[...rgba].join(", ")})`);return}
     if(/pixelator/.test(name)){const small=document.createElement("canvas"),smallCtx=small.getContext("2d");small.width=Math.max(1,Math.floor(canvas.width/14));small.height=Math.max(1,Math.floor(canvas.height/14));smallCtx.drawImage(image,0,0,small.width,small.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(small,0,0,canvas.width,canvas.height)}
     else if(/rounded corners/.test(name)){ctx.beginPath();ctx.roundRect(0,0,canvas.width,canvas.height,Math.min(canvas.width,canvas.height)*.12);ctx.clip();ctx.drawImage(image,0,0)}
     else if(/rotator|rotation tool/.test(name)){canvas.width=image.naturalHeight;canvas.height=image.naturalWidth;ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(Math.PI/2);ctx.drawImage(image,-image.naturalWidth/2,-image.naturalHeight/2)}
     else{if(/grayscale/.test(name))ctx.filter="grayscale(1)";if(/sepia/.test(name))ctx.filter="sepia(1)";if(/inverter/.test(name))ctx.filter="invert(1)";if(/blur/.test(name))ctx.filter="blur(3px)";if(/enhancer|sharp/.test(name))ctx.filter="contrast(1.2) saturate(1.15)";if(/brightness/.test(name))ctx.filter="brightness(1.2)";if(/contrast/.test(name))ctx.filter="contrast(1.4)";if(/saturation/.test(name))ctx.filter="saturate(1.5)";if(/hue/.test(name))ctx.filter="hue-rotate(90deg)";if(/mirror|flip tool|flipper/.test(name)){ctx.translate(canvas.width,0);ctx.scale(-1,1)}ctx.drawImage(image,0,0,canvas.width,canvas.height)}
     if(/watermark/.test(name)){ctx.font=`bold ${Math.max(16,canvas.width*.045)}px sans-serif`;ctx.textAlign="right";ctx.textBaseline="bottom";ctx.fillStyle="#ffffffcc";ctx.shadowColor="#000";ctx.shadowBlur=4;ctx.fillText("VexaKit",canvas.width-16,canvas.height-16)}
     if(/border|frame/.test(name)){ctx.strokeStyle="#c4f36b";ctx.lineWidth=Math.max(4,Math.min(canvas.width,canvas.height)*.025);ctx.strokeRect(ctx.lineWidth/2,ctx.lineWidth/2,canvas.width-ctx.lineWidth,canvas.height-ctx.lineWidth)}
     const output=/to webp/.test(name)?"image/webp":/to jpeg|to jpg|quality changer/.test(name)?"image/jpeg":"image/png";
     const quality=Math.max(.1,Math.min(1,Number($("#genericQuality")?.value)||.92)),blob=await canvasToBlob(canvas,output,quality);downloadBlob(blob,`${file.name.replace(/\.[^.]+$/,"")}.${output==="image/jpeg"?"jpg":output.split("/")[1]}`);setResult(`Processed ${file.name} (${canvas.width} × ${canvas.height}).`);if(status)status.textContent="Image processed and downloaded.";return
    }
    if(/renamer/.test(t.name)){downloadBlob(files[0],`renamed-${files[0].name}`);setResult(`Downloaded renamed-${files[0].name}`);return}
    if(t.cat==="Files"&&/file splitter/.test(t.name)){const file=files[0],partSize=Math.ceil(file.size/2);for(let start=0,index=1;start<file.size;start+=partSize,index++)downloadBlob(file.slice(start,start+partSize),`${file.name}.part${index}`);setResult(`Split ${file.name} into ${Math.ceil(file.size/partSize)} parts.`);return}
    if(t.cat==="Files"&&/file merger/.test(t.name)){downloadBlob(new Blob(files,{type:files[0].type}),`merged-${files[0].name}`);setResult(`Combined ${files.length} files in order.`);return}
    if(/duplicate file finder/.test(t.name)){const duplicates=files.filter((file,index)=>files.findIndex(other=>other.name===file.name&&other.size===file.size)!==index);setResult(duplicates.length?duplicates.map(file=>file.name).join("\n"):"No duplicate names and sizes found in the selected files.");return}
    setResult(`${details.join("\n\n")}\n\nThis browser does not include the required conversion or media engine, so no file was changed.`);
    if(status)status.textContent="File details are ready; this operation needs an additional codec.";
   }catch(error){if(status)status.textContent=error.message;toast(error.message,"error")}
  };
  return;
 }
 run.onclick=async()=>{try{const value=genericTextResult(t,$("#genericInput").value);if(value==="ASYNC_HASH"){const algorithm=/sha512/.test(t.name.toLowerCase())?"SHA-512":"SHA-256",digest=await crypto.subtle.digest(algorithm,new TextEncoder().encode($("#genericInput").value));setResult([...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,"0")).join(""))}else if(value==="ASYNC_MD5")setResult(md5Hex($("#genericInput").value));else if(value==="ASYNC_URL_CHECK"){const url=$("#genericInput").value.trim();let parsed;try{parsed=new URL(url)}catch(e){throw new Error("Enter a complete URL starting with http:// or https://.")}if(!["http:","https:"].includes(parsed.protocol))throw new Error("Only HTTP and HTTPS URLs are supported.");let response;try{response=await fetch(parsed.href,{method:"HEAD",mode:"cors",redirect:"follow",credentials:"omit"})}catch(e){throw new Error("This website blocks browser access (CORS) or is unreachable. No API key was used.")}const finalUrl=response.url||parsed.href;setResult(`${t.name}\nHTTP status: ${response.status}${response.statusText?` ${response.statusText}`:""}\nFinal URL: ${finalUrl}${finalUrl!==parsed.href?"\nRedirected: yes":"\nRedirected: no"}`)}else if(value==="ASYNC_IMAGE"){const source=$("#genericInput").value.trim(),match=source.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s),mime=match?match[1]:"image/png",encoded=match?match[2]:source;let raw;try{raw=atob(encoded)}catch(e){throw new Error("Enter valid Base64 image data.")}const bytes=Uint8Array.from(raw,char=>char.charCodeAt(0)),blob=new Blob([bytes],{type:mime}),ext=mime.split("/")[1].replace("jpeg","jpg");downloadBlob(blob,`decoded-image.${ext}`);setResult(`Decoded image downloaded as ${ext.toUpperCase()}.`)}else setResult(value);if(status)status.textContent="Done. Review or copy your result."}catch(error){setResult(error.message);if(status)status.textContent=error.message}};
 if(/qr code customizer|text to qr code|wifi qr code|vcard qr code|email qr code|phone qr code|url qr code/i.test(t.name))run.onclick=()=>{const text=$("#genericInput").value.trim();if(!text){setResult("Enter the information to encode.");return}if(!window.QRCode){setResult("QR support library is unavailable. Check your internet connection.");return}const out=$("#genericQrOutput"),size=Math.max(100,Math.min(600,Number($("#qrSize")?.value)||240));out.replaceChildren();const holder=document.createElement("div");holder.style.cssText="padding:12px;background:#fff;border-radius:10px";out.append(holder);new QRCode(holder,{text,width:size,height:size,colorDark:$("#qrForeground")?.value||"#171b2a",colorLight:$("#qrBackground")?.value||"#ffffff",correctLevel:QRCode.CorrectLevel.H});setTimeout(()=>{const canvas=holder.querySelector("canvas"),image=holder.querySelector("img"),link=document.createElement("a");if(canvas)link.href=canvas.toDataURL("image/png");else if(image)link.href=image.src;else return;link.download="vexakit-qr.png";link.textContent="Download QR PNG";link.className="btn btn-primary";out.append(link)},100);setResult("QR code created locally.")};
 $("#copyGeneric").onclick=()=>copyText($("#resultBox").textContent);
}
function openTool(id){releaseConversionUrls();let t=tools.find(x=>x.id===id);if(!t)return;currentTool=t;document.body.classList.add("tool-page");addRecent(id);$("#modalIcon").textContent=t.icon;$("#modalIcon").style.cssText=`--tone:${t.tone};--tint:${t.tint};color:${t.tone};background:${t.tint}`;$("#modalCategory").textContent=t.cat.toUpperCase()+" TOOL";$("#modalTitle").textContent=t.name;$("#modalDescription").textContent=t.desc;$("#favoriteTool").textContent=favs().includes(id)?"♥":"♡";$("#toolWorkspace").innerHTML=toolUI(id);let oldGuide=document.getElementById("toolGuide");if(oldGuide)oldGuide.remove();let guideWrap=document.createElement("div");guideWrap.innerHTML=toolGuide(t);guideWrap.firstElementChild.id="toolGuide";$("#toolWorkspace").after(guideWrap.firstElementChild);let related=tools.filter(x=>x.cat===t.cat&&x.id!==id).slice(0,4);let extras=document.getElementById("toolRelated");if(!extras){extras=document.createElement("section");extras.id="toolRelated";extras.className="tool-related";$(".tool-modal").appendChild(extras)}extras.innerHTML=`<div class="related-head"><div><small>KEEP YOUR FLOW</small><h3>Related ${t.cat} tools</h3></div><a href="${location.pathname}">Browse all tools ↗</a></div><div class="related-list">${related.map(x=>`<a href="?tool=${x.id}" class="related-item"><span style="--tone:${x.tone};--tint:${x.tint}">${x.icon}</span><b>${x.name}</b><i>↗</i></a>`).join("")}</div>`;$("#toolOverlay").classList.add("open");$("#toolOverlay").setAttribute("aria-hidden","false");document.body.style.overflow="";wireTool(id)}
function hideToolView(){
  if(focusInterval){clearInterval(focusInterval);focusInterval=null;}
  releaseConversionUrls();
  $("#toolOverlay").classList.remove("open");
  $("#toolOverlay").setAttribute("aria-hidden","true");
  document.body.style.overflow=""; document.body.classList.remove("tool-page"); currentTool=null;
}
function closeTool(){
  const url=new URL(location.href);
  if(url.searchParams.has("tool")){
    url.searchParams.delete("tool"); history.pushState({},"",url.pathname+url.search+url.hash);
  }
  hideToolView();
}
window.addEventListener("popstate",()=>{
  const id=new URLSearchParams(location.search).get("tool");
  if(id && tools.some(t=>t.id===id)){openTool(id);}
  else hideToolView();
});
// Related-tool links stay inside the app and open the selected tool immediately.
document.addEventListener("click",e=>{
  const link=e.target.closest("a.related-item");
  if(link){e.preventDefault();const id=new URL(link.href).searchParams.get("tool");if(id)navigateTool(id);}
});
function toolUI(id){switch(id){
case"compress":case"resize":case"convert":case"crop":return `<div class="dropzone"><strong>Choose an image to get started</strong>Files stay on this device. JPG, PNG, WebP supported.<input id="imgFile" type="file" accept="image/*"></div><div id="imgControls" hidden><img id="imgPreview" class="preview-image"><div class="field-grid">${id==="compress"?field("Quality (0.1–1)","quality","","number","0.78"):id==="resize"?field("Width (px)","width","","number","800")+field("Height (px)","height","","number","600"):id==="convert"?`<div class="field"><label>OUTPUT FORMAT</label><select id="format"><option value="image/webp">WebP</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></select></div>`:`<div class="field"><label>Aspect ratio</label><select id="aspect"><option value="free">Free crop (center)</option><option value="1">Square 1:1</option><option value="1.7777778">Landscape 16:9</option><option value=".8">Portrait 4:5</option></select></div>`}</div>${button(id==="compress"?"Compress & download":id==="resize"?"Resize & download":id==="convert"?"Convert & download":"Crop & download","processImage")}<p class="subtle" id="imgInfo"></p></div>`;
case"pdfjpg":return `<div class="dropzone"><strong>Choose a PDF file</strong>Pages are converted on this device. First use needs an internet connection to load the PDF renderer.<input id="pdfImageFile" type="file" accept="application/pdf,.pdf"></div><div class="field-grid"><div class="field"><label for="pdfJpgQuality">JPG QUALITY</label><select id="pdfJpgQuality"><option value="1.5">Standard</option><option value="2">High</option><option value="3">Print</option></select></div></div>${button("Convert PDF pages to JPG","convertPdfJpg")}<p class="subtle" id="pdfImageStatus">No file selected.</p><div id="pdfImageResults" class="conversion-results"></div>`;
case"jpgpdf":case"multiple-images-to-pdf":case"screenshot-to-pdf":return `<div class="dropzone"><strong>Choose images to add to your PDF</strong>Select one or more images. They are converted locally in your browser. First use needs an internet connection to load the PDF generator.<input id="jpgPdfFiles" type="file" accept="${id==="jpgpdf"?"image/jpeg,.jpg,.jpeg":"image/*"}" multiple></div><div class="field-grid"><div class="field"><label for="jpgPdfSize">PDF PAGE SIZE</label><select id="jpgPdfSize"><option value="a4">A4</option><option value="letter">Letter</option><option value="image">Fit page to image</option></select></div></div>${button("Create PDF","createJpgPdf")}<p class="subtle" id="jpgPdfStatus">No images selected.</p>`;
case"jpegtjpg":return `<div class="dropzone"><strong>Choose JPEG photos</strong>Convert one or multiple JPEG/JFIF images into standard .jpg downloads. Files stay on this device.<input id="jpegFiles" type="file" accept="image/jpeg,.jpg,.jpeg" multiple></div>${button("Convert to JPG","convertJpegJpg")}<p class="subtle" id="jpegJpgStatus">No images selected.</p><div id="jpegJpgResults" class="conversion-results"></div>`;
case"jpgpptx":return `<div class="dropzone"><strong>Choose JPG/JPEG photos</strong>Each image becomes a full-slide PowerPoint page. First use needs an internet connection to load the presentation generator.<input id="pptxImages" type="file" accept="image/jpeg,.jpg,.jpeg" multiple></div>${button("Create PowerPoint","createJpgPptx")}<p class="subtle" id="pptxStatus">No images selected.</p>`;
case"palette":return `<p class="subtle">Choose a starting colour. We'll build a five-colour palette around it.</p><div class="field-grid">${field("Base colour","baseColor","","color","#ff9278")}</div>${button("Generate palette")}<div id="swatches" class="swatches"></div>`;
case"gradient":return `<div class="field-grid">${field("Start colour","gradA","","color","#ff9278")}${field("End colour","gradB","","color","#8277e8")}<div class="field"><label>ANGLE</label><input id="gradAngle" type="range" min="0" max="360" value="120"></div></div><div id="gradientPreview" class="color-preview"></div><div class="result-box" id="gradientCode"></div>${button("Copy CSS","copyGradient","btn-secondary")}`;
case"qr":return `${field("Text or URL","qrText","https://example.com")}${button("Generate QR code")}<div id="qrOut" style="display:grid;place-items:center;padding:16px"></div>`;
case"password":return `<div class="field-grid">${field("Password length","passLength","","number","20")}${field("How many?","passCount","","number","1")}</div><div class="field"><label>INCLUDE</label><div class="btn-row"><label><input type="checkbox" id="upper" checked> Uppercase</label><label><input type="checkbox" id="lower" checked> Lowercase</label><label><input type="checkbox" id="digits" checked> Numbers</label><label><input type="checkbox" id="symbols" checked> Symbols</label></div></div>${button("Generate passwords")}${result()}`;
case"uuid":return `${field("Quantity","uuidCount","","number","5")}${button("Generate UUIDs")}${result()}`;
case"hash":return `${area("TEXT TO HASH","hashInput") }<div class="field"><label>ALGORITHM</label><select id="hashAlg"><option>SHA-256</option><option>SHA-1</option><option>SHA-384</option><option>SHA-512</option></select></div>${button("Generate hash")}${result()}`;
case"json":return `${area("JSON INPUT","jsonInput",'{ "hello": "world" }')}<div class="btn-row">${button("Format JSON","formatJson")}${button("Minify JSON","minifyJson","btn-secondary")}</div>${result()}`;
case"base64":return `${area("INPUT TEXT","baseInput") }<div class="btn-row">${button("Encode","encode64")}${button("Decode","decode64","btn-secondary")}</div>${result()}`;
case"url":return `${area("INPUT TEXT / URL","urlInput")}<div class="btn-row">${button("Encode","encodeUrl")}${button("Decode","decodeUrl","btn-secondary")}</div>${result()}`;
case"regex":return `${field("Regular expression","regexPattern","e.g. [A-Z]+")}${area("TEST TEXT","regexText")}<div class="field"><label>FLAGS</label><input id="regexFlags" value="gi" class="tool-input"></div>${button("Find matches")}${result()}`;
case"word":return `${area("YOUR TEXT","wordInput","Start typing or paste your text...")}<div class="quick-stats" style="margin:12px 0 0;grid-template-columns:repeat(4,1fr)"><div class="stat"><div><b id="words">0</b><small>WORDS</small></div></div><div class="stat"><div><b id="chars">0</b><small>CHARACTERS</small></div></div><div class="stat"><div><b id="sentences">0</b><small>SENTENCES</small></div></div><div class="stat"><div><b id="readtime">0m</b><small>READ TIME</small></div></div></div>`;
case"case":return `${area("TEXT TO TRANSFORM","caseInput")}<div class="btn-row"><button class="btn btn-primary" data-case="upper">UPPERCASE</button><button class="btn btn-secondary" data-case="lower">lowercase</button><button class="btn btn-secondary" data-case="title">Title Case</button><button class="btn btn-secondary" data-case="sentence">Sentence case</button><button class="btn btn-secondary" data-case="camel">camelCase</button><button class="btn btn-secondary" data-case="snake">snake_case</button></div>${result()}`;
case"lorem":return `${field("Paragraphs","loremCount","","number","3")}<div class="btn-row"><button class="btn btn-primary" id="loremPara">Generate paragraphs</button><button class="btn btn-secondary" id="loremWords">Generate 100 words</button></div>${result()}`;
case"markdown":return `<div class="field-grid">${area("MARKDOWN","mdInput","# Heading\\n\\nWrite **bold**, *italic*, and lists...")}<div class="field"><label>LIVE PREVIEW</label><div class="result-box" id="mdPreview" style="height:190px;overflow:auto"></div></div></div><p class="subtle">Basic Markdown preview. Raw HTML is escaped for safety.</p>`;
case"percentage":return `<div class="field"><label>CALCULATE WHAT % OF A NUMBER</label><div class="field-grid">${field("Percentage","pctA","","number","15")}${field("Number","pctB","","number","250")}</div></div><div class="btn-row">${button("Calculate","calcPct")}</div><div id="pctResult" class="metric-result">37.5</div><div class="subtle">You can also use the increase / decrease calculator below.</div><div class="field-grid">${field("Original value","pctOld","","number","100")}${field("New value","pctNew","","number","125")}</div>${button("Find percentage change","calcChange","btn-secondary")}${result()}`;
case"unit":return `<div class="field"><label>CONVERSION TYPE</label><select id="unitType"><option value="length">Length</option><option value="weight">Weight</option><option value="temp">Temperature</option></select></div>${field("Value","unitValue","","number","1")}<div class="field-grid"><div class="field"><label>FROM</label><select id="unitFrom"></select></div><div class="field"><label>TO</label><select id="unitTo"></select></div></div>${button("Convert")}${result()}`;
case"age":return `${field("Date of birth","birthDate","","date","2000-01-01")}${button("Calculate age")}${result()}`;
case"bmi":return `<div class="field-grid">${field("Height (cm)","heightCm","","number","170")}${field("Weight (kg)","weightKg","","number","65")}</div>${button("Calculate BMI")}<div id="bmiResult" class="metric-result">—</div><div id="bmiNote" class="subtle"></div>`;
case"tip":return `<div class="field-grid">${field("Bill amount (₹)","bill","","number","1200")}${field("Tip (%)","tipPct","","number","10")}${field("People","people","","number","3")}</div>${button("Split the bill")}<div id="tipResult" class="metric-result">₹440.00</div><div id="tipNote" class="subtle"></div>`;
case"loan":return `<div class="field-grid">${field("Loan amount (₹)","loanAmount","","number","500000")}${field("Annual interest (%)","loanRate","","number","9")}${field("Tenure (years)","loanYears","","number","5")}</div>${button("Calculate EMI")}<div id="loanResult" class="metric-result">—</div><div id="loanNote" class="subtle"></div>`;
case"timestamp":return `${field("Unix timestamp (seconds)","unixTime","e.g. 1700000000","","")}${button("Convert timestamp","toDate")}${result()}<div class="result-label">OR CONVERT DATE TO UNIX</div>${field("Date and time","dateTime","","datetime-local")}${button("Convert to timestamp","toUnix","btn-secondary")}`;
case"pomodoro":return `<div class="field-grid">${field("Focus minutes","focusMins","","number","25")}${field("Break minutes","breakMins","","number","5")}</div><div class="timer-display" id="focusDisplay">25:00</div><div class="progress-track"><i id="focusProgress"></i></div><div class="btn-row" style="justify-content:center;margin-top:17px">${button("Start","focusStart")}${button("Pause","focusPause","btn-secondary")}${button("Reset","focusReset","btn-secondary")}</div><p class="subtle" id="focusLabel" style="text-align:center">FOCUS SESSION · TAKE IT ONE STEP AT A TIME</p>`;
case"stopwatch":return `<div class="timer-display" id="stopDisplay">00:00.00</div><div class="btn-row" style="justify-content:center">${button("Start","stopStart")}${button("Lap","stopLap","btn-secondary")}${button("Reset","stopReset","btn-secondary")}</div><div id="laps" class="result-box">Your lap times will appear here.</div>`;
case"csv":return `<div class="dropzone"><strong>Open a CSV file</strong>Your spreadsheet is parsed locally.<input id="csvFile" type="file" accept=".csv,text/csv"></div><div class="field" style="margin-top:12px"><label>FILTER ROWS</label><input id="csvSearch" placeholder="Search table..." disabled></div><div id="csvTable" class="table-wrap"></div><button id="csvDownload" class="btn btn-secondary" style="margin-top:10px" hidden>Download filtered CSV</button>`;
case"invoice":return `<div class="field-grid">${field("Your business","invBusiness","Studio / Company")}${field("Invoice number","invNumber","INV-001","text","INV-001")}${field("Bill to","invClient","Client name")}${field("Date","invDate","","date",new Date().toISOString().slice(0,10))}</div>${area("ITEMS (one per line: description, quantity, unit price)","invItems","Website design, 1, 12000\\nLogo design, 1, 5000")}<div class="field-grid">${field("Tax (%)","invTax","","number","0")}${field("Currency symbol","invCurrency","₹","text","₹")}</div>${button("Generate printable invoice","makeInvoice")}<div id="invoicePreview" class="result-box">Your invoice preview will appear here.</div>`;
case"favicon":return `<div class="field-grid">${field("Symbol or letter","favText","✦","text","✦")}<div class="field"><label>BACKGROUND</label><input id="favBg" type="color" value="#ff9278"></div><div class="field"><label>FOREGROUND</label><input id="favFg" type="color" value="#202438"></div></div><canvas id="favCanvas" width="256" height="256" style="width:128px;height:128px;border-radius:28px;display:block;margin:12px auto"></canvas>${button("Download PNG favicon","downloadFav")}`;
default:return genericToolUI(currentTool||tools.find(tool=>tool.id===id))}}
function setResult(v){let el=$("#resultBox");if(el)el.textContent=String(v)}
function copyText(v){if(!navigator.clipboard?.writeText)return toast("Clipboard access unavailable","error");navigator.clipboard.writeText(v).then(()=>toast("Copied to clipboard")).catch(()=>toast("Clipboard access unavailable","error"))}
function downloadBlob(blob,name){let a=document.createElement("a"),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function readAsDataUrl(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error(`Could not read ${file.name}.`));reader.readAsDataURL(file)})}
function loadImageData(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error("One of the selected files is not a readable image."));image.src=src})}
function canvasToBlob(canvas,type,quality){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("The browser could not create the converted image.")),type,quality))}
function showConversionError(status,error){status.textContent=error.message||"Conversion failed. Please try again.";toast(status.textContent,"error")}
function wireTool(id){
if(id==="pdfjpg"){
 const input=$("#pdfImageFile"),button=$("#convertPdfJpg"),status=$("#pdfImageStatus"),results=$("#pdfImageResults");
 button.onclick=async()=>{const file=input.files[0];if(!file)return toast("Choose a PDF file first.","error");if(file.size>50*1024*1024)return showConversionError(status,new Error("This PDF is larger than 50 MB. Choose a smaller file."));
  button.disabled=true;results.replaceChildren();status.textContent="Loading PDF tools…";
  try{const pdfjs=await loadConversionLibrary("pdfjs"),pdf=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise;status.textContent=`Rendering ${pdf.numPages} page${pdf.numPages===1?"":"s"}…`;
   for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){const page=await pdf.getPage(pageNumber),quality=+$("#pdfJpgQuality").value,base=page.getViewport({scale:1}),scale=Math.min(quality,Math.sqrt(16000000/(base.width*base.height))),viewport=page.getViewport({scale}),canvas=document.createElement("canvas");canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);const context=canvas.getContext("2d");if(!context)throw new Error("Canvas is unavailable in this browser.");await page.render({canvasContext:context,viewport}).promise;const blob=await canvasToBlob(canvas,"image/jpeg",.92),url=trackConversionUrl(blob),item=document.createElement("div"),preview=document.createElement("img"),link=document.createElement("a");item.className="conversion-output";preview.src=url;preview.alt=`PDF page ${pageNumber} preview`;link.href=url;link.download=`${file.name.replace(/\.pdf$/i,"")}-page-${String(pageNumber).padStart(2,"0")}.jpg`;link.className="btn btn-secondary";link.textContent=`Download page ${pageNumber} JPG`;item.append(preview,link);results.append(item);canvas.width=0;canvas.height=0;status.textContent=`Converted ${pageNumber} of ${pdf.numPages} pages.`}
   toast("PDF pages converted to JPG.");
  }catch(error){showConversionError(status,error)}finally{button.disabled=false}
 };return
}
if(id==="jpgpdf"||id==="multiple-images-to-pdf"||id==="screenshot-to-pdf"){
 const input=$("#jpgPdfFiles"),button=$("#createJpgPdf"),status=$("#jpgPdfStatus");
 input.onchange=()=>{status.textContent=`${input.files.length} image${input.files.length===1?"":"s"} selected.`};
 button.onclick=async()=>{const files=[...input.files];if(!files.length)return toast("Choose at least one JPG image first.","error");if(files.some(file=>file.size>25*1024*1024))return showConversionError(status,new Error("Each image must be smaller than 25 MB."));
  button.disabled=true;status.textContent="Loading PDF tools…";
  try{const JsPDF=await loadConversionLibrary("jspdf"),records=await Promise.all(files.map(async file=>{const data=await readAsDataUrl(file),image=await loadImageData(data),canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const context=canvas.getContext("2d");if(!context)throw new Error("Canvas is unavailable in this browser.");context.fillStyle="#ffffff";context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0);return{file,data:canvas.toDataURL("image/jpeg",.92),image}})),size=$("#jpgPdfSize").value,first=records[0],firstLandscape=first.image.width>first.image.height,firstFormat=size==="image"?[Math.min(first.image.width/96*25.4,1000),Math.min(first.image.height/96*25.4,1000)]:size,doc=new JsPDF({orientation:firstLandscape?"landscape":"portrait",unit:"mm",format:firstFormat});
   records.forEach((record,index)=>{const landscape=record.image.width>record.image.height,format=size==="image"?[Math.min(record.image.width/96*25.4,1000),Math.min(record.image.height/96*25.4,1000)]:size;if(index>0)doc.addPage(format,landscape?"landscape":"portrait");const pageWidth=doc.internal.pageSize.getWidth(),pageHeight=doc.internal.pageSize.getHeight(),ratio=Math.min(pageWidth/record.image.width,pageHeight/record.image.height),width=record.image.width*ratio,height=record.image.height*ratio;doc.addImage(record.data,"JPEG",(pageWidth-width)/2,(pageHeight-height)/2,width,height,"","FAST")});
   downloadBlob(doc.output("blob"),"vexakit-images.pdf");status.textContent=`Created a PDF with ${records.length} page${records.length===1?"":"s"}.`;toast("PDF created and downloaded.");
  }catch(error){showConversionError(status,error)}finally{button.disabled=false}
 };return
}
if(id==="jpegtjpg"){
 const input=$("#jpegFiles"),button=$("#convertJpegJpg"),status=$("#jpegJpgStatus"),results=$("#jpegJpgResults");
 input.onchange=()=>{status.textContent=`${input.files.length} image${input.files.length===1?"":"s"} selected.`};
 button.onclick=async()=>{const files=[...input.files];if(!files.length)return toast("Choose at least one JPEG image first.","error");button.disabled=true;results.replaceChildren();status.textContent="Converting images…";
  try{for(let index=0;index<files.length;index++){const file=files[index],image=await loadImageData(await readAsDataUrl(file)),canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const context=canvas.getContext("2d");if(!context)throw new Error("Canvas is unavailable in this browser.");context.drawImage(image,0,0);const blob=await canvasToBlob(canvas,"image/jpeg",.95),url=trackConversionUrl(blob),item=document.createElement("div"),preview=document.createElement("img"),link=document.createElement("a");item.className="conversion-output";preview.src=url;preview.alt=`${file.name} JPG preview`;link.href=url;link.download=`${file.name.replace(/\.[^.]+$/,"")||"image"}.jpg`;link.className="btn btn-secondary";link.textContent=`Download ${link.download}`;item.append(preview,link);results.append(item);canvas.width=0;canvas.height=0;status.textContent=`Converted ${index+1} of ${files.length} images.`}
   toast("JPEG images converted to JPG.");
  }catch(error){showConversionError(status,error)}finally{button.disabled=false}
 };return
}
if(id==="jpgpptx"){
 const input=$("#pptxImages"),button=$("#createJpgPptx"),status=$("#pptxStatus");
 input.onchange=()=>{status.textContent=`${input.files.length} image${input.files.length===1?"":"s"} selected.`};
 button.onclick=async()=>{const files=[...input.files];if(!files.length)return toast("Choose at least one JPG image first.","error");if(files.some(file=>file.size>25*1024*1024))return showConversionError(status,new Error("Each image must be smaller than 25 MB."));
  button.disabled=true;status.textContent="Loading PowerPoint tools…";
  try{const PptxGenJS=await loadConversionLibrary("pptx"),pptx=new PptxGenJS();pptx.layout="LAYOUT_WIDE";pptx.author="VexaKit";pptx.subject="Photo presentation";const slideWidth=13.333,slideHeight=7.5;
   for(let index=0;index<files.length;index++){const data=await readAsDataUrl(files[index]),image=await loadImageData(data),slide=pptx.addSlide(),scale=Math.min(slideWidth/image.width,slideHeight/image.height),width=image.width*scale,height=image.height*scale;slide.addImage({data,x:(slideWidth-width)/2,y:(slideHeight-height)/2,w:width,h:height});status.textContent=`Prepared slide ${index+1} of ${files.length}.`}
   await pptx.writeFile({fileName:"vexakit-photos.pptx"});status.textContent=`Created a PowerPoint with ${files.length} slide${files.length===1?"":"s"}.`;toast("PowerPoint created and downloaded.");
  }catch(error){showConversionError(status,error)}finally{button.disabled=false}
 };return
}
if(["compress","resize","convert","crop"].includes(id)){let file=$("#imgFile"),img;file.onchange=()=>{let f=file.files[0];if(!f)return;img=new Image();img.onload=()=>{$("#imgControls").hidden=false;$("#imgPreview").src=img.src;$("#imgInfo").textContent=`Original: ${img.width} × ${img.height} · ${(f.size/1024).toFixed(1)} KB`};img.src=URL.createObjectURL(f)};$("#processImage").onclick=()=>{if(!img)return;let c=document.createElement("canvas"),w=img.width,h=img.height;if(id==="resize"){w=Math.max(1,+$("#width").value||w);h=Math.max(1,+$("#height").value||h)}if(id==="crop"){let r=$("#aspect").value,sw=img.width,sh=img.height;if(r!=="free"){r=+r;if(sw/sh>r)sw=sh*r;else sh=sw/r}c.width=Math.round(sw);c.height=Math.round(sh);c.getContext("2d").drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,0,0,sw,sh)}else{c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h)}let mime=id==="convert"?$("#format").value:"image/jpeg",q=id==="compress"?Math.min(1,Math.max(.1,+$("#quality").value||.78)):.9;c.toBlob(blob=>{downloadBlob(blob,`vexakit-${id}.${mime.split("/")[1]}`);$("#imgInfo").textContent=`Done · ${(blob.size/1024).toFixed(1)} KB · ${c.width} × ${c.height}`;toast("Image processed and downloaded")},mime,q)};return}
if(id==="palette"){$("#run").onclick=()=>{let base=$("#baseColor").value,hex=base.slice(1),n=parseInt(hex,16),r=n>>16,g=n>>8&255,b=n&255;let colors=[-32,-16,0,16,32].map(d=>[r,g,b].map(x=>Math.max(0,Math.min(255,x+d))).map(x=>x.toString(16).padStart(2,"0")).join(""));$("#swatches").innerHTML=colors.map(c=>`<div class="swatch" data-color="#${c}"><i style="background:#${c}"></i><span>#${c}</span></div>`).join("");$$(".swatch").forEach(s=>s.onclick=()=>copyText(s.dataset.color))};$("#run").click();return}
if(id==="gradient"){let update=()=>{let v=`linear-gradient(${$("#gradAngle").value}deg, ${$("#gradA").value}, ${$("#gradB").value})` ;$("#gradientPreview").style.background=v;$("#gradientCode").textContent=`background: ${v};`};["gradA","gradB","gradAngle"].forEach(x=>$("#"+x).oninput=update);update();$("#copyGradient").onclick=()=>copyText($("#gradientCode").textContent);return}
if(id==="qr"){$("#run").onclick=()=>{let text=$("#qrText").value.trim();if(!text)return toast("Enter text or a URL","error");if(!window.QRCode)return toast("QR library could not load. Check your internet connection.","error");$("#qrOut").innerHTML="";let box=document.createElement("div");box.style.cssText="background:white;padding:12px;border-radius:10px";$("#qrOut").append(box);new QRCode(box,{text,width:210,height:210,colorDark:"#171b2a",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.H});setTimeout(()=>{let c=box.querySelector("canvas");if(c){let b64=c.toDataURL("image/png");let a=document.createElement("a");a.href=b64;a.download="vexakit-qr.png";a.textContent="Download QR PNG";a.className="btn btn-primary";a.style.marginTop="12px";$("#qrOut").append(a)}},120)};return}
if(id==="password"){$("#run").onclick=()=>{let len=Math.max(4,Math.min(128,+$("#passLength").value||20)),count=Math.max(1,Math.min(20,+$("#passCount").value||1)),sets=[];if($("#upper").checked)sets.push("ABCDEFGHJKLMNPQRSTUVWXYZ");if($("#lower").checked)sets.push("abcdefghijkmnopqrstuvwxyz");if($("#digits").checked)sets.push("23456789");if($("#symbols").checked)sets.push("!@#$%^&*()-_=+[]{}?");if(!sets.length)return toast("Select at least one character set","error");let all=sets.join(""),out=Array.from({length:count},()=>{let a=sets.map(s=>s[crypto.getRandomValues(new Uint32Array(1))[0]%s.length]);while(a.length<len)a.push(all[crypto.getRandomValues(new Uint32Array(1))[0]%all.length]);return a.sort(()=>Math.random()-.5).join("")});setResult(out.join("\n"));};return}
if(id==="uuid"){$("#run").onclick=()=>{let n=Math.max(1,Math.min(100,+$("#uuidCount").value||5));setResult(Array.from({length:n},()=>crypto.randomUUID()).join("\n"))};return}
if(id==="hash"){$("#run").onclick=async()=>{let data=new TextEncoder().encode($("#hashInput").value),alg=$("#hashAlg").value;let hash=await crypto.subtle.digest(alg,data);setResult([...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join(""))};return}
if(id==="json"){let fn=min=>{try{let v=JSON.parse($("#jsonInput").value);setResult(JSON.stringify(v,null,min?0:2));}catch(e){setResult("Invalid JSON: "+e.message)}};$("#formatJson").onclick=()=>fn(false);$("#minifyJson").onclick=()=>fn(true);return}
if(id==="base64"){$("#encode64").onclick=()=>{try{setResult(btoa(unescape(encodeURIComponent($("#baseInput").value))))}catch(e){setResult(e.message)}};$("#decode64").onclick=()=>{try{setResult(decodeURIComponent(escape(atob($("#baseInput").value.trim()))))}catch(e){setResult("Invalid Base64 input")}};return}
if(id==="url"){$("#encodeUrl").onclick=()=>setResult(encodeURIComponent($("#urlInput").value));$("#decodeUrl").onclick=()=>{try{setResult(decodeURIComponent($("#urlInput").value))}catch(e){setResult("Invalid encoded URL")}};return}
if(id==="regex"){$("#run").onclick=()=>{try{let re=new RegExp($("#regexPattern").value,$("#regexFlags").value),txt=$("#regexText").value,matches=[...txt.matchAll(new RegExp(re.source,re.flags.includes("g")?re.flags:re.flags+"g"))];setResult(matches.length?matches.map((m,i)=>`${i+1}. "${m[0]}" at index ${m.index}`).join("\n"):`No matches found. (${matches.length})`)}catch(e){setResult("Regex error: "+e.message)}};return}
if(id==="word"){let fn=()=>{let t=$("#wordInput").value,words=t.trim()?t.trim().split(/\s+/).length:0;$("#words").textContent=words;$("#chars").textContent=t.length;$("#sentences").textContent=(t.match(/[.!?]+/g)||[]).length;$("#readtime").textContent=Math.ceil(words/200)+"m"};$("#wordInput").oninput=fn;return}
if(id==="case"){$$("[data-case]").forEach(b=>b.onclick=()=>{let t=$("#caseInput").value,v=t;switch(b.dataset.case){case"upper":v=t.toUpperCase();break;case"lower":v=t.toLowerCase();break;case"title":v=t.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());break;case"sentence":v=t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g,c=>c.toUpperCase());break;case"camel":v=t.toLowerCase().replace(/[^a-z0-9]+(.)/g,(_,c)=>c.toUpperCase());break;case"snake":v=t.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")}setResult(v)});return}
if(id==="lorem"){let para=()=>{let s="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum.";setResult(Array.from({length:Math.max(1,Math.min(20,+$("#loremCount").value||3))},()=>s).join("\n\n"))};$("#loremPara").onclick=para;$("#loremWords").onclick=()=>setResult(("Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ").repeat(15).trim().split(/\s+/).slice(0,100).join(" "));return}
if(id==="markdown"){let esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));let render=()=>{let s=esc($("#mdInput").value).split("\n").map(line=>line.startsWith("### ")?`<h3>${line.slice(4)}</h3>`:line.startsWith("## ")?`<h2>${line.slice(3)}</h2>`:line.startsWith("# ")?`<h1>${line.slice(2)}</h1>`:line.startsWith("- ")?`<li>${line.slice(2)}</li>`:line?`<p>${line.replace(/\*\*(.*?)\*\*/g,"<b>$1</b>").replace(/\*(.*?)\*/g,"<i>$1</i>")}</p>`:"").join("");$("#mdPreview").innerHTML=s};$("#mdInput").oninput=render;render();return}
if(id==="percentage"){$("#calcPct").onclick=()=>$("#pctResult").textContent=(+$("#pctA").value/100*+$("#pctB").value).toLocaleString();$("#calcChange").onclick=()=>{let a=+$("#pctOld").value,b=+$("#pctNew").value;setResult(a?`${((b-a)/a*100).toFixed(2)}% ${b>=a?"increase":"decrease"}`:"Original value cannot be zero")};return}
if(id==="unit"){let sets={length:{Meter:1,Kilometer:1000,Centimeter:.01,Millimeter:.001,Mile:1609.344,Foot:.3048,Inch:.0254},weight:{Kilogram:1,Gram:.001,Pound:.45359237,Ounce:.0283495},temp:{Celsius:0,Fahrenheit:1,Kelvin:2}};let populate=()=>{let s=sets[$("#unitType").value];$("#unitFrom").innerHTML=Object.keys(s).map(x=>`<option>${x}</option>`).join("");$("#unitTo").innerHTML=Object.keys(s).map(x=>`<option>${x}</option>`).join("");$("#unitTo").selectedIndex=1};$("#unitType").onchange=populate;populate();$("#run").onclick=()=>{let type=$("#unitType").value,v=+$("#unitValue").value,a=$("#unitFrom").value,b=$("#unitTo").value,out;if(type==="temp"){let c=a==="Celsius"?v:a==="Fahrenheit"?(v-32)*5/9:v-273.15;out=b==="Celsius"?c:b==="Fahrenheit"?c*9/5+32:c+273.15}else out=v*sets[type][a]/sets[type][b];setResult(`${out.toLocaleString(undefined,{maximumFractionDigits:6})} ${b}`)};return}
if(id==="age"){$("#run").onclick=()=>{let d=new Date($("#birthDate").value+"T00:00:00"),now=new Date();if(!$("#birthDate").value||d>now)return setResult("Enter a valid date in the past.");let y=now.getFullYear()-d.getFullYear(),m=now.getMonth()-d.getMonth(),day=now.getDate()-d.getDate();if(day<0){m--;day+=new Date(now.getFullYear(),now.getMonth(),0).getDate()}if(m<0){y--;m+=12}setResult(`${y} years, ${m} months and ${day} days`)};return}
if(id==="bmi"){$("#run").onclick=()=>{let h=+$("#heightCm").value/100,w=+$("#weightKg").value;if(!h||!w)return;let v=w/(h*h);$("#bmiResult").textContent=v.toFixed(1);$("#bmiNote").textContent=v<18.5?"Below the usual adult BMI range.":v<25?"Within the usual adult BMI range.":v<30?"Above the usual adult BMI range.":"In the higher adult BMI range. BMI is a screening measure, not a diagnosis."};return}
if(id==="tip"){$("#run").onclick=()=>{let bill=+$("#bill").value,tip=+$("#tipPct").value/100,n=Math.max(1,+$("#people").value);let each=bill*(1+tip)/n;$("#tipResult").textContent=`₹${each.toFixed(2)} each` ;$("#tipNote").textContent=`Tip: ₹${(bill*tip).toFixed(2)} · Total: ₹${(bill*(1+tip)).toFixed(2)} · ${n} people`};return}
if(id==="loan"){$("#run").onclick=()=>{let p=+$("#loanAmount").value,r=+$("#loanRate").value/1200,n=+$("#loanYears").value*12;if(!p||!n)return;let emi=r?p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1):p/n,total=emi*n;$("#loanResult").textContent=`₹${emi.toLocaleString("en-IN",{maximumFractionDigits:2})} / month`;$("#loanNote").textContent=`Total payment ₹${total.toLocaleString("en-IN",{maximumFractionDigits:2})} · Interest ₹${(total-p).toLocaleString("en-IN",{maximumFractionDigits:2})}`};return}
if(id==="timestamp"){$("#toDate").onclick=()=>{let d=new Date(+$("#unixTime").value*1000);setResult(isNaN(d)?"Enter a valid timestamp":d.toLocaleString()+" · "+d.toISOString())};$("#toUnix").onclick=()=>{let d=new Date($("#dateTime").value);setResult(isNaN(d)?"Enter a valid date":Math.floor(d.getTime()/1000))};return}
if(id==="pomodoro"){let total=25*60,remaining=total,mode="focus";let display=()=>{$("#focusDisplay").textContent=`${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`;$("#focusProgress").style.width=((total-remaining)/total*100)+"%"};let reset=()=>{mode="focus";total=Math.max(1,+$("#focusMins").value||25)*60;remaining=total;$("#focusLabel").textContent="FOCUS SESSION · TAKE IT ONE STEP AT A TIME";display()};$("#focusStart").onclick=()=>{if(focusInterval)return;focusInterval=setInterval(()=>{remaining--;display();if(remaining<=0){clearInterval(focusInterval);focusInterval=null;mode=mode==="focus"?"break":"focus";total=(mode==="focus"?+$("#focusMins").value:+$("#breakMins").value)*60;remaining=total;$("#focusLabel").textContent=mode==="focus"?"FOCUS SESSION":"BREAK TIME · YOU EARNED IT";display();toast(mode==="break"?"Focus session complete — take a break!":"Break complete — ready for another round?")}},1000)};$("#focusPause").onclick=()=>{clearInterval(focusInterval);focusInterval=null};$("#focusReset").onclick=()=>{clearInterval(focusInterval);focusInterval=null;reset()};reset();return}
if(id==="stopwatch"){let tick=()=>{let ms=stopwatchState.elapsed+(stopwatchState.running?Date.now()-stopwatchState.start:0),m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,cs=Math.floor(ms/10)%100;$("#stopDisplay").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}.${String(cs).padStart(2,"0")}`};let timer=setInterval(()=>{if($("#stopDisplay"))tick();else clearInterval(timer)},30);$("#stopStart").onclick=()=>{if(!stopwatchState.running){stopwatchState.start=Date.now();stopwatchState.running=true}};$("#stopLap").onclick=()=>{if(!stopwatchState.running)return;let ms=stopwatchState.elapsed+Date.now()-stopwatchState.start;stopwatchState.laps.push(ms);$("#laps").textContent=stopwatchState.laps.map((v,i)=>`Lap ${i+1}  ${Math.floor(v/60000)}:${String(Math.floor(v/1000)%60).padStart(2,"0")}.${String(Math.floor(v/10)%100).padStart(2,"0")}`).join("\n")};$("#stopReset").onclick=()=>{stopwatchState={start:0,elapsed:0,running:false,laps:[]};$("#laps").textContent="Your lap times will appear here.";tick()};return}
if(id==="csv"){let rows=[];$("#csvFile").onchange=()=>{let f=$("#csvFile").files[0];if(!f)return;let r=new FileReader();r.onload=()=>{let text=r.result,lines=text.split(/\r?\n/).filter(Boolean),parse=line=>{let a=[],v="",q=false;for(let i=0;i<line.length;i++){let c=line[i];if(c==='"'&&line[i+1]==='"'){v+='"';i++}else if(c==='"')q=!q;else if(c===","&&!q){a.push(v);v=""}else v+=c}a.push(v);return a};rows=lines.map(parse);$("#csvSearch").disabled=false;renderCsv();$("#csvDownload").hidden=false};r.readAsText(f)};let renderCsv=()=>{let q=$("#csvSearch").value.toLowerCase(),filtered=rows.filter((r,i)=>i===0||r.join(" ").toLowerCase().includes(q));$("#csvTable").innerHTML=`<table>${filtered.slice(0,201).map((r,i)=>`<tr>${r.map(c=>i===0?`<th>${escapeHtml(c)}</th>`:`<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}</table><p class="subtle">Showing ${Math.max(0,filtered.length-1)} matching rows (max 200 shown).</p>`};$("#csvSearch").oninput=renderCsv;$("#csvDownload").onclick=()=>{let q=$("#csvSearch").value.toLowerCase(),data=rows.filter((r,i)=>i===0||r.join(" ").toLowerCase().includes(q)).map(r=>r.map(c=>`"${c.replace(/"/g,'""')}"`).join(",")).join("\n");downloadBlob(new Blob([data],{type:"text/csv"}),"filtered.csv")};return}
if(id==="invoice"){$("#makeInvoice").onclick=()=>{let sym=$("#invCurrency").value||"₹",lines=$("#invItems").value.split("\n").filter(Boolean).map(x=>{let a=x.split(",");return {name:a[0].trim(),qty:+a[1]||1,price:+a[2]||0}}),sub=lines.reduce((s,x)=>s+x.qty*x.price,0),tax=sub*(+$("#invTax").value||0)/100,total=sub+tax;let html=`<html><head><title>Invoice ${$("#invNumber").value}</title><style>body{font:14px Arial;padding:45px;color:#222}h1{font-size:34px}table{width:100%;border-collapse:collapse;margin:30px 0}td,th{padding:12px;border-bottom:1px solid #ddd;text-align:left}.right{text-align:right}.total{font-size:20px;font-weight:bold}</style></head><body><h1>INVOICE</h1><h2>${escapeHtml($("#invBusiness").value)}</h2><p>Invoice: ${escapeHtml($("#invNumber").value)}<br>Date: ${escapeHtml($("#invDate").value)}<br>Bill to: ${escapeHtml($("#invClient").value)}</p><table><tr><th>Description</th><th>Qty</th><th>Price</th><th class="right">Amount</th></tr>${lines.map(x=>`<tr><td>${escapeHtml(x.name)}</td><td>${x.qty}</td><td>${sym}${x.price.toFixed(2)}</td><td class="right">${sym}${(x.qty*x.price).toFixed(2)}</td></tr>`).join("")}</table><p class="right">Subtotal: ${sym}${sub.toFixed(2)}<br>Tax: ${sym}${tax.toFixed(2)}</p><p class="right total">Total: ${sym}${total.toFixed(2)}</p><script>window.onload=()=>window.print()<\/script></body></html>`;let w=window.open("","_blank");if(!w)return toast("Allow pop-ups to print invoice","error");w.document.write(html);w.document.close();$("#invoicePreview").textContent=`${lines.length} line items · Total ${sym}${total.toFixed(2)} · Print dialog opened.`};return}
if(id==="favicon"){let draw=()=>{let c=$("#favCanvas"),ctx=c.getContext("2d");ctx.fillStyle=$("#favBg").value;ctx.beginPath();ctx.roundRect(0,0,256,256,54);ctx.fill();ctx.fillStyle=$("#favFg").value;ctx.font="bold 150px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText($("#favText").value||"✦",128,136)};["favText","favBg","favFg"].forEach(x=>$("#"+x).oninput=draw);draw();$("#downloadFav").onclick=()=>$("#favCanvas").toBlob(b=>downloadBlob(b,"favicon.png"));return}
const tool=tools.find(item=>item.id===id);if(tool){wireGenericTool(tool);return}
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toggleTheme(){let t=document.documentElement.dataset.theme==="light"?"dark":"light";document.documentElement.dataset.theme=t;save("theme",t);["#themeToggle","#toolThemeToggle"].forEach(sel=>{let el=$(sel);if(el)el.textContent=t==="light"?"☾":"☼"})}
$("#themeToggle").onclick=toggleTheme;$("#toolThemeToggle").onclick=toggleTheme;
let theme=load("theme","dark");document.documentElement.dataset.theme=theme;["#themeToggle","#toolThemeToggle"].forEach(sel=>{let el=$(sel);if(el)el.textContent=theme==="light"?"☾":"☼"});
$("#favoriteTool").onclick=()=>currentTool&&toggleFav(currentTool.id);$("#closeTool").onclick=closeTool;$("#toolOverlay").onclick=e=>{if(e.target===$("#toolOverlay"))closeTool()};$("#resetTool").onclick=()=>currentTool&&openTool(currentTool.id);
const searchSuggestions=document.createElement("div");searchSuggestions.id="searchSuggestions";searchSuggestions.className="search-suggestions";searchSuggestions.setAttribute("role","listbox");searchSuggestions.setAttribute("aria-label","Tool suggestions");searchSuggestions.hidden=true;$(".search-panel").append(searchSuggestions);$("#mainSearch").setAttribute("aria-autocomplete","list");$("#mainSearch").setAttribute("aria-controls","searchSuggestions");
$("#mainSearch").oninput=e=>{if(currentView!=="home")setView("home");search=e.target.value;activeFilter="All";renderTools();renderSuggestions(search)};$("#shortcutSearch").onclick=()=>{if(currentView!=="home")setView("home");$("#mainSearch").focus();window.scrollTo({top:0,behavior:"smooth"})};$("#mainSearch").onkeydown=e=>{const box=$("#searchSuggestions"),items=[...box.querySelectorAll(".search-suggestion")],current=items.findIndex(item=>item.classList.contains("active"));if(e.key==="ArrowDown"&&items.length){e.preventDefault();const next=items[(current+1)%items.length];items.forEach(item=>{item.classList.remove("active");item.setAttribute("aria-selected","false")});next.classList.add("active");next.setAttribute("aria-selected","true");$("#mainSearch").setAttribute("aria-activedescendant",next.id)}else if(e.key==="ArrowUp"&&items.length){e.preventDefault();const next=items[(current-1+items.length)%items.length];items.forEach(item=>{item.classList.remove("active");item.setAttribute("aria-selected","false")});next.classList.add("active");next.setAttribute("aria-selected","true");$("#mainSearch").setAttribute("aria-activedescendant",next.id)}else if(e.key==="Enter"){const selected=items.find(item=>item.classList.contains("active")),tool=selected&&tools.find(item=>item.id===selected.dataset.suggestion),fallback=filtered()[0];hideSuggestions();if(tool)navigateTool(tool.id);else if(fallback)navigateTool(fallback.id)}else if(e.key==="Escape")hideSuggestions()};searchSuggestions.onclick=e=>{const item=e.target.closest("[data-suggestion]");if(item){hideSuggestions();navigateTool(item.dataset.suggestion)}};document.addEventListener("click",e=>{if(!e.target.closest(".search-panel"))hideSuggestions()});$("#clearSearch").onclick=()=>{search="";activeFilter="All";$("#mainSearch").value="";hideSuggestions();setView("home")};
$("#filterRow").onclick=e=>{let b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;search="";$("#mainSearch").value="";renderTools()};
$$(".nav-item[data-view]").forEach(b=>b.onclick=()=>{if(b.dataset.view==="home"){activeFilter="All";search="";$("#mainSearch").value=""}setView(b.dataset.view);$("#sidebar").classList.remove("open")});
$("#gridView").onclick=()=>{listMode=false;$("#gridView").classList.add("selected");$("#listView").classList.remove("selected");$("#toolsGrid").classList.remove("list-view")};$("#listView").onclick=()=>{listMode=true;$("#listView").classList.add("selected");$("#gridView").classList.remove("selected");$("#toolsGrid").classList.add("list-view")};
$("#menuBtn").onclick=()=>$("#sidebar").classList.add("open");$("#mobileClose").onclick=()=>$("#sidebar").classList.remove("open");
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(currentView!=="home")setView("home");$("#mainSearch").focus()}if((e.ctrlKey||e.metaKey)&&e.key==="1"){e.preventDefault();activeFilter="All";search="";$("#mainSearch").value="";setView("home")}if(e.key==="Escape"){closeTool();$("#sidebar").classList.remove("open")}});
renderCats();renderFeatured();renderTools();$("#toolCount").textContent=tools.length;document.querySelector(".hero-meta span").textContent=`✳ ${tools.length} MINI TOOLS`;
const requestedTool=new URLSearchParams(location.search).get("tool");if(requestedTool&&tools.some(t=>t.id===requestedTool)){const pageTool=tools.find(t=>t.id===requestedTool);document.title=`${pageTool.name} — Free Online ${pageTool.cat} Tool | VexaKit`;const descMeta=document.querySelector('meta[name="description"]');if(descMeta)descMeta.content=`Use VexaKit ${pageTool.name} online for free. ${pageTool.desc} Browser-based and easy to use.`;const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=`https://shiva-dev-coding.github.io/VexaKit_Editing-_Website/?tool=${encodeURIComponent(requestedTool)}`;const ogTitle=document.querySelector('meta[property="og:title"]');if(ogTitle)ogTitle.content=`${pageTool.name} — VexaKit`;const ogDesc=document.querySelector('meta[property="og:description"]');if(ogDesc)ogDesc.content=pageTool.desc;openTool(requestedTool);$("#crumbCurrent").textContent=pageTool.name;}
if("serviceWorker"in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));

