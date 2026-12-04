(() => {
    const dialog = document.getElementById('school-chat');
    const form = dialog.querySelector('form');
    const input = form.querySelector('input');
    const send = form.querySelector('button');
    const messages = document.getElementById('school-chat-messages');
    const chatBody = dialog.querySelector('.school-chat-body');
    const prompt = document.getElementById('school-chat-prompt');
    const contactSection = document.getElementById('contact');
    const pageText = element => element?.textContent.trim().replace(/\s+/g, ' ') ?? '';
    const phoneNumbers = [...contactSection.querySelectorAll('a[href^="tel:"]')].map(pageText).filter(Boolean);
    const email = contactSection.querySelector('a[href^="mailto:"]')?.getAttribute('href').slice(7);
    const phoneReply = phoneNumbers.length ? 'विद्यालय के संपर्क नंबर: ' + phoneNumbers.join(' या ') + '।' : '';
    const emailReply = email ? 'विद्यालय का आधिकारिक ईमेल: ' + email : '';
    const contactReply = [phoneReply, emailReply].filter(Boolean).join(' ');
    const office = 'प्रवेश संबंधी जानकारी के लिए सोमवार से शनिवार, सुबह 10 बजे से दोपहर 2 बजे तक विद्यालय कार्यालय आएँ या +91 94153 26628 पर कॉल करें।';
    const admission = 'प्रवेश के लिए विद्यालय कार्यालय में इच्छित कक्षा बताकर आवेदन की प्रक्रिया, दस्तावेज़, शुल्क और अंतिम तिथि की पुष्टि करें। ' + office;
    const result = 'यह परिणाम जिला स्तरीय प्रतिभा खोज प्रतियोगिता 2026 का है। परिणाम 12 जनवरी 2027, मंगलवार, राष्ट्रीय युवा दिवस पर घोषित किए जाएंगे। उत्कृष्ट प्रदर्शन करने वाले विद्यार्थियों को उसी दिन सम्मानित किया जाएगा।';
    const individualResult = 'किसी विद्यार्थी के व्यक्तिगत अंक या परिणाम की पुष्टि के लिए विद्यालय कार्यालय से +91 94153 26628 पर संपर्क करें।';
    const answers = [
        ['कक्षाएँ|classes|which classes are available|classes at this school|kaunsi classes hain|school me kaun si class hai|class kitni tak hai|vidyalay khaan tk chltaaa h|vidyalay kahan tak chalta hai|school kahan tak chalta hai|school kahan tak hai|school kaha tak chalta hai|विद्यालय कहाँ तक चलता है|स्कूल कहाँ तक है|स्कूल कितनी कक्षा तक है|कौन सी कक्षाएँ हैं|किस कक्षा तक पढ़ाई होती है',
            'विद्यालय में नर्सरी से कक्षा 12वीं तक पढ़ाई होती है। Nursery to Class 12.'],
        ['शिक्षण माध्यम|medium|teaching medium|is the school english medium|english medium|hindi medium|medium kya hai|पढ़ाई किस माध्यम में होती है',
            'नर्सरी से कक्षा 5 तक अंग्रेज़ी माध्यम है। कक्षा 6 से 12 तक हिंदी माध्यम है।'],
        ['पता|address|school address|where is the school|school kahan hai|school kaha hai|स्कूल कहाँ है|विद्यालय का पता',
            'विद्यालय कटाईचवर, बनाफा, मऊ, उत्तर प्रदेश में है।'],
        ['संपर्क|contact|contact number|school phone number|email|phone number|school ka number|school ka email|विद्यालय का फोन नंबर',
            contactReply],
        ['प्रतिभा खोज का परिणाम|talent search|talent search result|result date|when is the talent search result|talent search ka result kab aayega|प्रतिभा खोज का परिणाम कब आएगा',
            result],
        ['प्रवेश|admission|admissions|how to apply for admission|admission kaise le|admission kaise hoga|प्रवेश कैसे लें',
            admission],
        ['समय|दिन|timing|timings|office hours|office timing|admission timing|admission time|admission days|school timing|school timings|स्कूल का समय|प्रवेश का समय|प्रवेश के दिन|कार्यालय का समय|admission ke liye kab aaye',
            office],
        ['result|result kiska hai|kiska result|which result|what result|result ka din|result kis din hai|परिणाम|किसका परिणाम|परिणाम किसका है|परिणाम किस दिन है',
            result],
        ['विद्यालय के बारे में|school information|tell me about the school|school ke bare me batao|school ki jankari|स्कूल के बारे में बताइए',
            'स्वामी विवेकानन्द ज्ञान ज्योति स्कूल कटाईचवर, बनाफा, मऊ में है। यहाँ नर्सरी से कक्षा 12 तक पढ़ाई होती है। विद्यालय शिक्षा के साथ खेलकूद, अनुशासन और नैतिक मूल्यों पर ध्यान देता है।'],
        ['प्रबंधक|विद्यालय के प्रबंधक कौन हैं|manager|school manager|who is the school manager|manager kaun hain',
            'विद्यालय के प्रबंधक श्री शैलेन्द्र सिंह हैं।'],
        ['प्रधानाचार्य|प्रधानाचार्य कौन हैं|विद्यालय के प्रधानाचार्य कौन हैं|principal|school principal|who is the principal|principal kaun hain',
            'विद्यालय के प्रधानाचार्य श्री आत्मा प्रसाद हैं।'],
        ['प्रबंधन|विद्यालय प्रबंधन|school management|management',
            'विद्यालय के प्रबंधक श्री शैलेन्द्र सिंह और प्रधानाचार्य श्री आत्मा प्रसाद हैं।'],
        ['शैक्षिक भ्रमण|भ्रमण कब होता है|tour|school tour|educational tour|school trip|vidyalay ka tour|does the school organize trips',
            'विद्यालय हर वर्ष शैक्षिक भ्रमण आयोजित करता है। विद्यार्थी ऐतिहासिक, सांस्कृतिक और शैक्षिक स्थलों का भ्रमण करते हैं।'],
        ['विद्यालय की विशेषताएँ|हमारी विशेषताएँ|सुविधाएँ|school features|school facilities|features|facilities|sports|खेलकूद',
            'विद्यालय गुणवत्तापूर्ण व आधुनिक शिक्षा, सर्वांगीण विकास, सुरक्षित और अनुशासित वातावरण, खेलकूद तथा संस्कारों पर ध्यान देता है।'],
        ['चित्र दीर्घा|gallery|school photos|school gallery|photos|विद्यालय की तस्वीरें',
            'विद्यालय की गतिविधियों और उपलब्धियों की तस्वीरें वेबसाइट की चित्र दीर्घा में हैं। शैक्षिक भ्रमण और प्रतिभा खोज की तस्वीरें उनके अपने सेक्शन में हैं।'],
        ['प्रवेश शुल्क|आवश्यक दस्तावेज़|आवेदन की अंतिम तिथि|स्कूल की फीस|admission fee|school fees|admission documents|admission deadline|fees kitni hai|admission last date',
            'इस जानकारी की पुष्टि के लिए विद्यालय कार्यालय से +91 94153 26628 पर संपर्क करें।']
    ];
    const replyByQuestion = new Map(answers.flatMap(([questions, reply]) => questions.split('|').map(question => [question, reply])));
    const normalize = value => value.normalize('NFC').toLowerCase().trim().replace(/[?!।.]+$/u, '').trim().replace(/\s+/g, ' ');

    const introductions = [
        'मेरा नाम RB है। मैं स्वामी विवेकानन्द ज्ञान ज्योति स्कूल की Digital Assistant हूँ। मैं विद्यालय की कक्षाओं, प्रवेश, प्रतिभा खोज और संपर्क से जुड़ी जानकारी देती हूँ।',
        'नमस्ते! मैं RB, स्वामी विवेकानन्द ज्ञान ज्योति स्कूल की Digital Assistant हूँ। आप मुझसे कक्षाओं, प्रवेश, प्रतिभा खोज और विद्यालय के संपर्क के बारे में पूछ सकते हैं।',
        'मैं RB हूँ। स्वामी विवेकानन्द ज्ञान ज्योति स्कूल की Digital Assistant के रूप में मैं कक्षाओं, प्रवेश, प्रतिभा खोज और संपर्क की जानकारी साझा करती हूँ।',
        'आप मुझे RB कह सकते हैं। मैं स्वामी विवेकानन्द ज्ञान ज्योति स्कूल की Digital Assistant हूँ और कक्षाओं, प्रवेश, प्रतिभा खोज व संपर्क संबंधी सवालों में मदद करती हूँ।'
    ];
    let introductionIndex = 0;
    const topicPatterns = [
        [/(?:annual function|annual day|वार्षिक समारोह|वार्षिक कार्यक्रम|वार्षिकोत्सव|varshik samaroh|varshik karyakram)/iu,
            'विद्यालय का वार्षिक समारोह मंगलवार, 12 जनवरी 2027 को राष्ट्रीय युवा दिवस के अवसर पर आयोजित होगा।'],

        [/(?:google maps|school map|directions to (?:the )?school|विद्यालय का नक्शा|स्कूल का नक्शा)/iu,
            'विद्यालय का पता कटाईचवर, बनाफा, मऊ, उत्तर प्रदेश है। Google Maps: ' + document.querySelector('#contact a[href*="maps"]').href],
        [/(?:मेरे|मेरा|मेरी|mera|meri|mere|my|individual|personal|roll no|roll number|रोल नंबर).*(?:result|score|marks|परिणाम|रिजल्ट|रिज़ल्ट|अंक)|(?:result|score|marks|परिणाम|रिजल्ट|रिज़ल्ट|अंक).*(?:roll|रोल नंबर|विद्यार्थी का|student)/iu, individualResult],
        [/(?:admission|प्रवेश|दाखिला).*(?:time|timing|hours|days|open|kab|samay|din|समय|बजे|दिन|कब)|(?:time|timing|hours|days|समय|बजे|दिन).*(?:admission|प्रवेश|दाखिला)/iu, office],
        [/(?:school office|विद्यालय कार्यालय|office|स्कूल|school).*(?:open|timing|hours|खुलता|खुलता है|खुलता कब|समय|बजे)/iu, office],
        [/(?:admission|प्रवेश|दाखिला).*(?:process|apply|form|document|fee|deadline|kaise|प्रक्रिया|आवेदन|दस्तावेज़|शुल्क|फीस|तिथि|कैसे)/iu, admission],
        [/(?:result|रिजल्ट|रिज़ल्ट|परिणाम).*(?:kab|kiska|when|date|day|कब|किसका|किस दिन|तिथि)|(?:talent search|प्रतिभा खोज|किसका).*(?:result|परिणाम|रिजल्ट|रिज़ल्ट)/iu, result],
        [/(?:principal|प्रधानाचार्य).*(?:who|name|kaun|naam|कौन|नाम)|(?:who|name|kaun|naam|कौन|नाम).*(?:principal|प्रधानाचार्य)/iu, 'विद्यालय के प्रधानाचार्य श्री आत्मा प्रसाद हैं।'],
        [/(?:manager|प्रबंधक).*(?:who|name|kaun|naam|कौन|नाम)|(?:who|name|kaun|naam|कौन|नाम).*(?:manager|प्रबंधक)/iu, 'विद्यालय के प्रबंधक श्री शैलेन्द्र सिंह हैं।']
    ];
    const websiteTopics = [
        [/(?:पता|लोकेशन|address|location|located|direction|map|kaha|kahan|कहाँ|कहां)/iu, /(?:school|विद्यालय|स्कूल|vidyalay|address|पता|लोकेशन|location|map)/iu, 'पता'],
        [/(?:कक्षा|classes|class|nursery|नर्सरी|lkg|ukg)/iu, /(?:school|विद्यालय|स्कूल|पढ़ाई|available|tak|तक|offer|admission|प्रवेश|कक्षाएँ)/iu, 'कक्षाएँ'],
        [/(?:माध्यम|medium)/iu, /(?:school|विद्यालय|स्कूल|class|कक्षा|english|hindi|हिंदी|अंग्रेज|पढ़ाई|पढ़ाते)/iu, 'शिक्षण माध्यम'],
        [/(?:फोन|मोबाइल|mobile|phone|number|contact|संपर्क|whatsapp|ईमेल|e-?mail)/iu, /(?:school|विद्यालय|स्कूल|office|कार्यालय|official|contact|संपर्क)/iu, 'संपर्क'],
        [/(?:tour|trip|भ्रमण|यात्रा)/iu, /(?:school|विद्यालय|स्कूल|educational|शैक्षिक|विद्यार्थी|छात्र)/iu, 'शैक्षिक भ्रमण'],
        [/(?:award|prize|ceremony|पुरस्कार|सम्मान|राष्ट्रीय युवा दिवस|youth day)/iu, /(?:school|विद्यालय|स्कूल|talent|प्रतिभा|युवा दिवस|result|परिणाम|समारोह)/iu, 'प्रतिभा खोज का परिणाम'],
        [/(?:gallery|photos|pictures|चित्र|तस्वीर)/iu, /(?:school|विद्यालय|स्कूल|event|कार्यक्रम|gallery|दीर्घा)/iu, 'चित्र दीर्घा'],
        [/(?:features|facilities|sports|खेल|विशेषत|सुविधा)/iu, /(?:school|विद्यालय|स्कूल|छात्र|students)/iu, 'विद्यालय की विशेषताएँ']
    ];
    const offTopicReplies = [
        'मैं केवल स्वामी विवेकानन्द ज्ञान ज्योति स्कूल की जानकारी साझा करती हूँ। विद्यालय से जुड़ा सवाल पूछें।',
        'मैं सिर्फ इसी विद्यालय से जुड़े प्रश्नों में आपकी मदद कर सकती हूँ।',
        'मेरी सहायता विद्यालय की जानकारी तक सीमित है। आप प्रवेश, कक्षाओं या प्रतिभा खोज के बारे में पूछ सकते हैं।',
        'मैं केवल इस विद्यालय के बारे में जानकारी देती हूँ। कृपया विद्यालय से जुड़ा प्रश्न लिखें।'
    ];
    let fallbackIndex = 0;

    function getReply(question) {
        const text = normalize(question);
        if (/^(?:hi+|he+y+|he+l+o+|namast[eé]+|namaskar|नमस्ते|नमस्कार)(?:\s+rb)?$/iu.test(text)) {
            return 'नमस्ते! मैं RB हूँ। बताइए, विद्यालय के बारे में आप क्या जानना चाहते हैं?';
        }
        const identity = text.replace(/([a-z])\1+/g, '$1');
        if (/^(?:name|nam|parichay|नाम|परिचय)$/u.test(identity)
            || /\b(?:apna|apka|tumhara|tumara|tera)\s+(?:name|nam|parichay)\b/u.test(identity)
            || /\b(?:name|nam|parichay)\s+(?:batao|btao|bataiye|kya hai)\b/u.test(identity) && !/\b(?:school|vidyalay|principal|manager)\b/u.test(identity)
            || /^(?:(?:what is|what's|what’s|tel me) )?your (?:name|introduction)|^who are you\b|^introduce yourself\b/u.test(identity)
            || /(?:अपना|आपका|तुम्हारा|तेरा)\s+(?:नाम|परिचय)|^(?:नाम|परिचय)\s+(?:क्या है|बताओ|बताइए)|^(?:आप कौन हैं|तुम कौन हो)/u.test(text)) {
            const reply = introductions[introductionIndex];
            introductionIndex = (introductionIndex + 1) % introductions.length;
            return reply;
        }
        const asksForEmail = /\b(?:gmail|e[ -]?mail|mail id)\b|ई[ -]?मेल|जीमेल/iu.test(text);
        const asksForPhone = /\b(?:mob(?:ile)?|phone|telephone|contact)\s*(?:no\.?|number)\b|\b(?:mob|number|whatsapp)\b|मोबाइल|फोन|व्हाट्सऐप|संपर्क नंबर/iu.test(text);
        const personalContact = /\b(?:my|personal|student|mera|meri|bachche)\b|मेरा|मेरी|व्यक्तिगत|विद्यार्थी का/iu.test(text);
        if ((asksForEmail || asksForPhone) && !personalContact) {
            const details = [asksForPhone ? phoneReply : '', asksForEmail ? emailReply : ''].filter(Boolean);
            if (details.length) return details.join(' ');
        }
        const exact = replyByQuestion.get(text);
        if (exact) return exact;
        const topic = topicPatterns.find(([pattern]) => pattern.test(text));
        if (topic) return topic[1];
        const websiteTopic = websiteTopics.find(([subject, context]) => subject.test(text) && context.test(text));
        if (websiteTopic) return replyByQuestion.get(websiteTopic[2]);
        if (/(?:\bschool\b|\bvidyalay\b|विद्यालय|स्कूल)/iu.test(text)) {
            return 'इस संबंध में अधिक जानकारी के लिए कृपया विद्यालय कार्यालय से संपर्क करें। ' + contactReply;
        }
        const reply = offTopicReplies[fallbackIndex];
        fallbackIndex = (fallbackIndex + 1) % offTopicReplies.length;
        return reply;
    }

    function addMessage(text, fromVisitor = false) {
        const message = document.createElement('p');
        message.className = fromVisitor ? 'chat-visitor' : 'chat-school';
        message.textContent = text;
        messages.append(message);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function ask(question) {
        addMessage(question, true);
        const reply = getReply(question);
        const typing = document.createElement('p');
        typing.className = 'chat-school school-chat-typing';
        typing.setAttribute('aria-label', 'RB जवाब लिख रही है');
        typing.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
        messages.append(typing);
        chatBody.scrollTop = chatBody.scrollHeight;
        send.disabled = true;

        setTimeout(() => {
            typing.remove();
            addMessage(reply);
            send.disabled = false;
        }, 4500);
    }

    document.getElementById('school-chat-dismiss').addEventListener('click', () => { prompt.hidden = true; });
    function openChat() {
        prompt.hidden = true;
        dialog.showModal();
    }

    document.getElementById('school-chat-open').addEventListener('click', openChat);
    prompt.querySelector('.school-chat-greeting').addEventListener('click', openChat);
    document.getElementById('school-chat-close').addEventListener('click', () => dialog.close());
    form.addEventListener('submit', event => {
        event.preventDefault();
        const question = input.value.trim();
        if (!question || send.disabled) return;
        ask(question);
        input.value = '';
    });
})();
