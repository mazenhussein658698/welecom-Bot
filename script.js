const resultDisplay = document.getElementById("resultText");
const voiceIndicator = document.getElementById("voiceCircle");
const audioEngine = document.getElementById("audioPlayer");

let isListening = false;
let speechSynth = window.speechSynthesis;
let arabicVoice = null;

function initializeVoiceSystem() {
    const voices = speechSynthesis.getVoices();
    arabicVoice = voices.find(v => v.lang.includes('ar')) || voices[0];
    if (voices.length === 0) {
        speechSynthesis.onvoiceschanged = () => {
            const newVoices = speechSynthesis.getVoices();
            arabicVoice = newVoices.find(v => v.lang.includes('ar')) || newVoices[0];
        };
    }
}

function speakText(text) {
    // تعديل الكلمات للإنجليزية للنطق الصحيح
    let modifiedText = text.replace(/ميكاترونكس/gi, 'Mechatronics');
    modifiedText = modifiedText.replace(/دكتور/gi, 'Dr');

    speechSynth.cancel();
    if (speechSynth && arabicVoice) {
        const utter = new SpeechSynthesisUtterance(modifiedText);
        utter.voice = arabicVoice;
        utter.lang = 'ar-EG';
        utter.rate = 0.9;
        speechSynth.speak(utter);
    } else {
        audioEngine.src = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(modifiedText)}&tl=ar&client=tw-ob`;
        audioEngine.play();
    }
}

// ======================= جميع الأسئلة والردود =======================
const keywordResponses = [
    // أسئلة قسم Mechatronics
    { keywords: ['رئيس', 'قسم', 'Mechatronics'], response: 'رئيس قسم Mechatronics الحالي هو دكتور أسامة محمد حامد.' },
    { keywords: ['سكرتير', 'تواصل'], response: 'سكرتير القسم هو بشمهندسه مي، يمكن التواصل معه في مكتب القسم.' },
    { keywords: ['نائب', 'برنامج'], response: 'نائب مدير البرنامج هو دكتور / وليد شعبان.' },
    { keywords: ['مستويات', 'Mechatronics'], response: 'مستويات Mechatronics في الكلية هي: 0, 100, 200, 300, 400.' },
    { keywords: ['ساعات', 'تخرج'], response: 'عدد الساعات المعتمدة المطلوبة للتخرج من قسم Mechatronics هو 160 ساعة.' },
    { keywords: ['عيادة', 'تعبان', 'مستشفى'], response: 'توجد مستشفى جامعية وعيادة أسنان لطلاب الهندسة.' },
    { keywords: ['مطعم', 'اكل'], response: 'يوجد مطعم جابي داخل كلية الهندسة.' },
    { keywords: ['فريق', 'مشروع', 'Mechatronics'], response: 'أعضاء الفريق: محمد إبراهيم السيد محمد، عبد الرحمن أشرف مختار محمد فشير، أحمد عصام عبدالوهاب الزيادي، محمد جمال الدين عبد اللطيف عبدالله الشافعي، محمد سمير، يوسف علي أحمد عثمان، وليد عاطف محمود إبراهيم الليثي، كريم أشرف شربيني سيد، أحمد أشرف شربيني سيد، صالح أحمد عبدالله صالح.' },
    { keywords: ['موقع', 'قسم', 'Mechatronics'], response: 'قسم Mechatronics يقع في كلية الهندسة بجامعة المنصورة، المبنى الرئيسي للقسم.' },
    { keywords: ['أهداف', 'قسم', 'Mechatronics'], response: 'تطوير مهارات الطلاب في التصميم الميكانيكي، الإلكترونيات، التحكم، والروبوتات، لتأهيلهم لسوق العمل والبحث العلمي.' },
    { keywords: ['برامج', 'دراسية', 'Mechatronics'], response: 'القسم يقدم برامج بكالوريوس وماجستير في Mechatronics، مع مساقات عملية ونظرية لتطوير المهارات التقنية.' },
    { keywords: ['تواصل', 'القسم'], response: 'يمكن التواصل مع القسم عبر المكتب الإداري داخل كلية الهندسة أو البريد الرسمي للجامعة.' },

    // الردود العامة
    { keywords: ['اسمك'], response: 'اسمي welecom bot، روبوت المعلومات الذكي.' },
    { keywords: ['انت مين'], response: 'أنا welecom bot، روبوت مساعد ذكي.' },
    { keywords: ['مين صنعك'], response: 'انا من تصنيع شركة NEXT CREATIVE تحت اشراف المهندس مازن حسين ابوزيد.' },
    { keywords: ['السلام عليكم'], response: 'وعليكم السلام ورحمة الله وبركاته.' },
    { keywords: ['زهقان', 'ملل', 'ممل'], response: 'لو زهقان، ممكن أشغل لك فيديو أو أجاوب على أي سؤال.' },
    { keywords: ['تعبان', 'إعياء', 'مساعده طبيه'], response: 'تم إرسال تنبيه للإسعافات الأولية. توجد عربة ذكية ستصل إليك فورًا.' }
];

function generateResponse(userInput) {
    const text = userInput.toLowerCase();
    for (const item of keywordResponses) {
        if (item.keywords.some(k => text.includes(k.toLowerCase()))) {
            return item.response;
        }
    }
    // الرد الافتراضي لأي كلمة
    return 'مش فاهم قصدك بالضبط، بس ممكن أسألك سؤال عن Mechatronics أو أجاوبك عن الجامعة.';
}

// ======================= التعرف على الصوت =======================
function startListening() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        speakText('المتصفح لا يدعم التعرف على الصوت');
        return;
    }
    if (isListening) { speakText('أنا بستمع لك دلوقتي'); return; }

    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'ar-EG';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    isListening = true;
    resultDisplay.textContent = '🎤 بستمع دلوقتي...';
    resultDisplay.style.color = '#2196F3';
    voiceIndicator.style.opacity = '1';
    voiceIndicator.style.animation = 'pulse 1.5s infinite';

    recognition.start();

    recognition.onresult = (event) => {
        const spoken = event.results[0][0].transcript;
        resultDisplay.innerHTML = `📝 قلت: "<strong>${spoken}</strong>"`;
        voiceIndicator.style.opacity = '0';
        voiceIndicator.style.animation = 'none';
        isListening = false;

        const response = generateResponse(spoken);
        speakText(response);
    };

    recognition.onerror = () => {
        resultDisplay.textContent = '❌ لم أسمعك جيداً';
        voiceIndicator.style.opacity = '0';
        voiceIndicator.style.animation = 'none';
        isListening = false;
        speakText('مش سامعك، جرب تكلم تاني.');
    };

    recognition.onend = () => {
        isListening = false;
        voiceIndicator.style.opacity = '0';
        voiceIndicator.style.animation = 'none';
    };
}

// ======================= بدء التشغيل =======================
window.onload = () => {
    initializeVoiceSystem();
    speakText('مرحباً بك! أنا welecom bot، روبوت المعلومات الذكي. اضغط على المايك وتكلم معي.');
    resultDisplay.innerHTML = '🤖 اضغط على المايك وتكلم معي';
};
