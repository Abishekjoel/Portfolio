/**
 * Projects data — used by the coffees in the Projects section and the "All Projects" gallery.
 * ---------------------------------------------------------------------------
 * Screenshots: drop an image into  assets/projects/  named after the slug
 * (e.g. assets/projects/kainook.jpg). Until a file exists, a generated cover
 * with the project name is shown instead. Use another name/extension by
 * changing `image`. (The album page shows larger text instead of a cover.)
 *
 * featured: order of appearance in the Projects section (omit = gallery only)
 */
const projectsData = [
    /* ───────────── Company projects ───────────── */
    {
        slug: 'kainook',
        image: 'assets/projects/kainook.webp',
        title: 'Kainook',
        category: 'company',
        type: 'Web & Mobile App',
        featured: 1,
        hue: 200,
        short: 'An international hotel, apartment and car rental platform, delivered as a website and a mobile app.',
        description: 'Kainook is an international booking platform where travellers can find and book hotels, apartments and rental cars in one place. I worked on it as part of the company team. It ships as both a responsive website and a mobile application.',
        tags: ['Website', 'Mobile App', 'Hotels', 'Car Rental'],
        highlights: [
            'Hotel, apartment and car rental bookings in a single platform',
            'Available as a website and as a mobile application',
            'Built for an international audience'
        ],
        live: 'https://kainook.com/',
        github: ''
    },
    {
        slug: 'gigznation',
        image: 'assets/projects/gigznation.webp',
        title: 'Gigznation',
        category: 'company',
        type: 'Web Portal',
        featured: 2,
        hue: 285,
        short: 'A portal that connects artists and venues so they can find, join and perform gigs.',
        description: 'Gigznation is a web portal that brings artists and venues together. Venues post gigs, artists discover and join them, and both sides manage the whole gig from one place.',
        tags: ['Web Portal', 'Artists', 'Venues', 'Gigs'],
        highlights: [
            'Artist and venue profiles',
            'Venues publish gigs; artists discover and join them',
            'End-to-end gig management in one portal'
        ],
        live: 'https://www.gigznation.com/',
        github: ''
    },
    {
        slug: 'sithara-marina',
        image: 'assets/projects/sithara-marina.webp',
        title: 'Sithara Marina',
        category: 'company',
        type: 'Booking Platform',
        hue: 195,
        short: 'A premium, luxury yacht booking platform.',
        description: 'Sithara Marina is a premium yacht booking platform for luxury charters, letting customers browse the fleet and book their experience online.',
        tags: ['Web App', 'Yacht Booking', 'Luxury'],
        highlights: [
            'Premium, luxury-focused booking experience',
            'Browse yachts and book charters online'
        ],
        live: 'https://sithara-marina-fe-1wgk-chi.vercel.app/',
        github: ''
    },
    {
        slug: 'little-sparks',
        image: 'assets/projects/little-sparks.webp',
        title: 'Little Sparks',
        category: 'company',
        type: 'Website',
        featured: 5,
        hue: 40,
        short: 'Website for the Little Sparks Global daycare program.',
        description: 'The Little Sparks Global website presents the daycare program to parents: what the program offers, how a day looks and how to get in touch.',
        tags: ['Website', 'Daycare', 'Education'],
        highlights: [
            'Daycare program pages for parents',
            'Clear program information and contact paths'
        ],
        live: 'https://www.littlesparksglobal.com/daycare-program.html',
        github: ''
    },

    /* ───────────── Personal projects ───────────── */
    {
        slug: 'violence-detection',
        image: 'assets/projects/violence-detection.webp',
        title: 'Violence Detection System',
        category: 'personal',
        type: 'Computer Vision',
        featured: 4,
        hue: 0,
        short: 'Real-time violence detection in video streams with an R3D-18 video model.',
        description: 'A real-time system that detects violence in video streams. A React front end uploads and plays videos, while a Django REST back end runs a PyTorch R3D-18 model with OpenCV to classify the footage.',
        tags: ['React', 'Django REST Framework', 'PyTorch', 'OpenCV', 'R3D-18'],
        stack: ['React', 'Vite', 'React Router', 'Axios', 'Django', 'Django REST Framework', 'PyTorch', 'OpenCV', 'R3D-18'],
        flow: [
            'Frontend — React + Vite + React Router + Axios',
            'Backend — Django + DRF serving the model with PyTorch and OpenCV',
            'Machine learning — dataset management, R3D-18 model, training and evaluation scripts',
            'Storage — uploads and exports'
        ],
        live: '',
        github: ''
    },
    {
        slug: 'alzheimers-prediction',
        title: "Alzheimer's Disease Prediction",
        category: 'personal',
        type: 'Medical AI',
        hue: 255,
        short: 'NeuroVista: a hybrid CNN + Swin Transformer model for predicting Alzheimer’s disease.',
        description: 'Alzheimer’s disease prediction built on NeuroVista, a hybrid deep learning model that combines a CNN with a Swin Transformer to analyse brain scans.',
        tags: ['Deep Learning', 'CNN', 'Swin Transformer'],
        stack: ['Python', 'PyTorch', 'CNN', 'Swin Transformer', 'TypeScript'],
        live: '',
        github: 'https://github.com/Abishekjoel/Alzheimer-s-Disease-Prediction'
    },
    {
        slug: 'melanoscan',
        image: 'assets/projects/melanoscan.webp',
        title: 'MelanoScan',
        category: 'personal',
        type: 'Medical AI',
        featured: 3,
        hue: 330,
        short: 'React + Django REST Framework app for AI-assisted melanoma screening and lesion analysis.',
        description: 'MelanoScan is a React and Django REST Framework application for melanoma screening and lesion analysis. It is based on the paper “A Hybrid Model for Early Melanoma Detection: Integrating YOLOv9 and Faster R-CNN”.',
        tags: ['React', 'Django REST Framework', 'YOLOv9', 'Faster R-CNN'],
        stack: ['React', 'Django', 'Django REST Framework', 'Python', 'YOLOv9', 'Faster R-CNN'],
        live: '',
        github: 'https://github.com/Abishekjoel/MelanoScan'
    },
    {
        slug: 'blinkwise',
        title: 'BlinkWise',
        category: 'personal',
        type: 'Medical AI',
        hue: 185,
        short: 'Early detection of diabetic retinopathy from retinal fundus images.',
        description: 'BlinkWise is an AI-powered web application that assists in the early detection of diabetic retinopathy from retinal fundus images. Using deep learning and computer vision, it analyses retinal scans and predicts the severity of diabetic retinopathy, supporting timely diagnosis and treatment.',
        tags: ['Deep Learning', 'Computer Vision', 'Healthcare'],
        stack: ['Python', 'Deep Learning', 'Computer Vision', 'HTML', 'CSS', 'JavaScript'],
        live: '',
        github: 'https://github.com/Abishekjoel/BlinkWise'
    },
    {
        slug: 'clouddna',
        title: 'CloudDNA',
        category: 'personal',
        type: 'Document AI',
        hue: 215,
        short: 'AI-powered, cloud-native digital asset intelligence platform.',
        description: 'CloudDNA is an AI-powered, cloud-native digital asset intelligence platform. It extracts text from PDFs, Word documents and images, detects keywords and language, summarises content and finds similar documents.',
        tags: ['Django', 'OCR', 'NLP', 'scikit-learn'],
        stack: ['Django 5', 'Bootstrap 5', 'Cloudinary', 'pdfplumber', 'PyMuPDF', 'python-docx', 'pytesseract', 'Tesseract OCR', 'spaCy', 'NLTK', 'scikit-learn'],
        flow: [
            'PDFs — pdfplumber + PyMuPDF, with OCR fallback',
            'Word documents — python-docx',
            'Images — pytesseract + Tesseract OCR',
            'Keywords and language — spaCy + NLTK',
            'Summaries and document similarity — scikit-learn TF-IDF'
        ],
        live: '',
        github: 'https://github.com/Abishekjoel/CLOUD-DNA'
    },
    {
        slug: 'comiccraft',
        title: 'ComicCraft',
        category: 'personal',
        type: 'Generative AI',
        hue: 20,
        short: 'Describe a story and get an illustrated comic, written by Gemini and painted by Stable Diffusion.',
        description: 'You describe a story (prompt, character, setting, tone, art style and 3–6 panels). Google Gemini writes the script, narration, dialogue and an image prompt for each panel, then Stable Diffusion (Hugging Face Diffusers, running locally) paints every panel. You read the comic in the browser and export it as a PDF.',
        tags: ['Google Gemini', 'Stable Diffusion', 'Diffusers'],
        stack: ['Python', 'Google Gemini', 'Stable Diffusion', 'Hugging Face Diffusers', 'PDF export'],
        flow: [
            'You describe the story, characters, setting, tone, art style and panel count',
            'Gemini writes the script, narration, dialogue and per-panel image prompts',
            'Stable Diffusion paints every panel locally',
            'Read the comic in the browser and export it as a PDF'
        ],
        live: '',
        github: 'https://github.com/Abishekjoel/ComicCraft'
    },
    {
        slug: 'wanderiq',
        title: 'WanderIQ',
        category: 'personal',
        type: 'AI Travel Planner',
        hue: 160,
        short: 'AI travel planner that generates itineraries and verifies every place on real maps.',
        description: 'WanderIQ is a full-stack AI travel planning app. A FastAPI back end asks a Groq-hosted LLM to generate the itinerary, checks each suggested place against OpenStreetMap, and saves trips so you can revisit your history.',
        tags: ['FastAPI', 'Groq LLM', 'OpenStreetMap', 'Leaflet.js'],
        stack: ['HTML5', 'CSS3', 'JavaScript', 'Leaflet.js', 'FastAPI', 'Groq LLM', 'OpenStreetMap Nominatim', 'Overpass API', 'SQLAlchemy', 'SQLite'],
        flow: [
            'Browser — HTML5, CSS3, vanilla JS and Leaflet.js maps',
            'FastAPI back end over a REST API',
            'Groq LLM (gpt-oss-120b with fallbacks) generates the itinerary',
            'OpenStreetMap Nominatim / Overpass verifies real-world places',
            'SQLAlchemy + SQLite store trips and history'
        ],
        live: '',
        github: 'https://github.com/Abishekjoel/WanderIQ'
    },
    {
        slug: 'roomora-ai',
        title: 'Roomora AI',
        category: 'personal',
        type: 'Generative AI',
        hue: 35,
        short: 'AI interior design studio that turns your room details into three design concepts.',
        description: 'Roomora AI is an AI-powered interior design studio. Groq reasons about your room details, dimensions and style to build a structured design prompt, and Pollinations AI (FLUX) generates three design concepts that appear in the Roomora gallery.',
        tags: ['Groq', 'Pollinations AI', 'FLUX'],
        stack: ['JavaScript', 'Groq', 'Pollinations AI', 'FLUX'],
        flow: [
            'You enter your room details, dimensions and style',
            'Groq AI reasons about the design',
            'A structured design prompt is built',
            'Pollinations AI (FLUX) generates three concepts',
            'The concepts appear in the Roomora AI gallery'
        ],
        live: '',
        github: 'https://github.com/Abishekjoel/Roomora-AI'
    },
    {
        slug: 'veridocx',
        title: 'VeriDocX',
        category: 'personal',
        type: 'Blockchain',
        hue: 230,
        short: 'Blockchain-powered document authentication with smart contracts and IPFS.',
        description: 'VeriDocX is a blockchain-powered document authentication system that ensures the integrity, ownership and tamper-proof verification of digital files using smart contracts and decentralized IPFS storage.',
        tags: ['Blockchain', 'Smart Contracts', 'IPFS'],
        stack: ['Python', 'Blockchain', 'Smart Contracts', 'IPFS'],
        live: '',
        github: 'https://github.com/Abishekjoel/VeriDocX'
    },
    {
        slug: 'carenova',
        title: 'CareNova',
        category: 'personal',
        type: 'AI Chatbot',
        hue: 140,
        short: 'AI healthcare chatbot for humans, animals and plants in one conversation.',
        description: 'CareNova is an AI-powered healthcare chatbot that provides intelligent medical assistance for humans, animals and plants through a single, unified conversational platform.',
        tags: ['AI Chatbot', 'Healthcare', 'Python'],
        stack: ['Python', 'Conversational AI'],
        live: '',
        github: 'https://github.com/Abishekjoel/CareNova'
    }
];

const GITHUB_PROFILE = 'https://github.com/Abishekjoel?tab=repositories';
