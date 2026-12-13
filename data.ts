export const SERVICES = [
  ['AI & LLMs', 'RAG and GraphRAG pipelines combining contextual and graph-based retrieval with LLMs, plus embeddings with ChromaDB and Ollama and fine-tuning with Unsloth.'],
  ['Machine Learning', 'PyTorch, Scikit-learn, KNN and PCA models, plus Wave-U-Net audio separation trained on MUSDB18.'],
  ['Data & Big Data', 'Pandas, NumPy, PySpark and SQL (MySQL, PostgreSQL) for pipelines and applied data science.'],
  ['Backend, Frontend & APIs', 'Frontend development with Angular alongside REST APIs in Python, FastAPI, and Flask; PostgreSQL schema design and queries; and LangChain inference endpoints.'],
  ['QA & Automation', 'API testing with Bruno, load testing with Apache JMeter, and automated UI and end-to-end suites in Selenium and Playwright.'],
  ['AWS Cloud', 'Cloud fundamentals across AWS services'],
];

export const EXPERIENCES = [
  {
    company: 'Verisk',
    title: 'Associate Software Engineer',
    period: 'December 2026 — Current',
    location: 'Lalitpur, Nepal',
    items: [
      'Develop frontend applications and reusable components using Angular.',
      'Build and maintain backend REST APIs with Python and FastAPI.',
      'Work with Amazon Aurora PostgreSQL for database queries, and application integration.',
      'Collaborate with engineering teams to deliver reliable, maintainable software features on AWS.'
    ],
    chips: ['Angular', 'Python', 'FastAPI', 'AWS', 'Amazon Aurora PostgreSQL']
  },
  {
    company: 'Verisk',
    title: 'Developer + QA Engineer Intern',
    period: 'July 2026 — November 2026',
    location: 'Lalitpur, Nepal',
    items: [
      'Developed and maintained backend services and RESTful APIs using Python and FastAPI.',
      'Worked with PostgreSQL for database design, queries, and data management.',
      'Contributed to AI-powered solutions involving RAG and GraphRAG, integrating LLMs with contextual and graph-based retrieval pipelines.',
      'Performed API testing using Bruno and performance/load testing using Apache JMeter.',
      'Developed automated UI and end-to-end tests using Selenium and Playwright.'
    ],
    chips: ['Python', 'FastAPI', 'PostgreSQL', 'RAG', 'GraphRAG', 'Bruno', 'Apache JMeter', 'Selenium', 'Playwright']
  },
  {
    company: 'Nnine Solution',
    title: 'Generative AI Intern',
    period: 'Feb 2025 — May 2025',
    location: 'Kathmandu, Nepal',
    items: [
      'Developed a RAG-based chatbot with domain-specific retrieval capabilities.',
      'Implemented embeddings and document chunking strategies using ChromaDB and Ollama.',
      'Built scalable ML inference endpoints with Flask and LangChain.',
      'Optimised retrieval performance through query analysis and knowledge-base refinement.'
    ],
    chips: ['RAG', 'ChromaDB', 'Ollama', 'Flask', 'LangChain']
  }
];

export const PROJECTS = [
  {
    name: 'Text Summarization Using LSA',
    tech: 'Python · Flask · MySQL · TF-IDF · SVD',
    description: 'Extractive text summarization system using Latent Semantic Analysis with adjustable summary length.',
    features: ['LSA via TF-IDF and SVD', 'Multi-format support — PDF, TXT, DOCX', 'Evaluated on DUC 2007 with ROUGE metrics', 'Adjustable summary length'],
    url: 'https://github.com/DiwasNeupane10/Text-Summarization-Using-LSA',
    linkText: 'View on GitHub'
  },
  {
    name: 'Audio Source Separation',
    tech: 'Python · PyTorch · Librosa · Flask',
    description: 'Wave-U-Net model for end-to-end music source separation into drums, bass, vocals, and other instruments.',
    features: ['Custom Wave-U-Net in PyTorch', 'Trained on the MUSDB18 dataset', 'Real-time audio separation pipeline', 'Resumable model checkpointing'],
    url: 'https://github.com/DiwasNeupane10/Wave-U-Net-Implementation-For-Audio-Source-Separation',
    linkText: 'View on GitHub'
  },
  {
    name: 'Medical Charges Prediction',
    tech: 'Python · Flask · Postman · NumPy · Pandas · Scikit-Learn',
    description: 'Machine learning model predicting medical charges from patient demographic and health data.',
    features: ['Preprocessed with Pandas and NumPy; trained via Scikit-learn', 'Model saved in .sav format for reusable inference', 'Flask API endpoints validated through Postman'],
    url: 'https://github.com/DiwasNeupane10/Predicting-Medical-Charges-Using-Machine-Learning',
    linkText: 'View on GitHub'
  },
  {
    name: 'Spotify Streaming History Analysis',
    tech: 'Python · NumPy · Pandas · Plotly · Streamlit',
    description: 'Interactive data analysis app to explore Spotify Extended Streaming History.',
    features: ['Overview of overall listening activity', 'Year-wise trend filtering and drill-down', 'Top artists, albums, and tracks by minutes played', 'Interactive line, bar, and pie charts'],
    url: 'https://spotify-extended-history-data-analysis-app-8dcusfzpqfmcnhw8smz.streamlit.app/',
    linkText: 'Live on Streamlit'
  },
  {
    name: 'StatsVision',
    tech: 'Python · Pandas · NumPy · Scikit-learn · Streamlit',
    description: 'Football analytics project for data-driven player comparison via ML and interactive visualisations.',
    features: ['Position-specific metrics for GKs and outfield players', 'KNN and cosine similarity models', 'PCA on high-dimensional performance data', 'Plotly charts in a Streamlit interface'],
    url: 'https://statvision.streamlit.app/',
    linkText: 'Live on Streamlit'
  },
  {
    name: 'Football Tactical Summary Generator',
    tech: 'HuggingFace · Unsloth · Ollama · Python',
    description: 'Fine-tuned Qwen3-4B model generating football tactical analysis from match data.',
    features: ['Fine-tuned with Unsloth for optimal performance', 'Synthetic data via Mistral:7b-instruct', '4-bit GGUF quantisation for VLLM compatibility', 'Instruction-based training pipeline'],
    url: 'https://github.com/DiwasNeupane10/FootBall-Tactical-Summary-Generator',
    linkText: 'View on GitHub'
  },
];

export const MARQUEE_1 = ['Python', 'FastAPI', 'Angular', 'PostgreSQL', 'RAG', 'GraphRAG', 'LangChain', 'PyTorch', 'PySpark', 'Playwright', 'Selenium', 'Docker'];
export const MARQUEE_2 = ['Bruno', 'Apache JMeter', 'ChromaDB', 'Ollama', 'Flask', 'HuggingFace', 'Unsloth', 'Streamlit', 'Pandas', 'Scikit-learn', 'AWS Cloud'];
export const ABOUT = "Software Engineer working across development and quality assurance, with experience building Python-based full-stack applications using FastAPI and Angular, designing RAG and GraphRAG solutions, and developing AI/ML applications. My experience spans backend engineering, API development, database integration, and automated testing using tools such as Bruno, JMeter, Selenium, and Playwright. I also have a strong foundation in machine learning, LLM fine-tuning, data pipelines, and applied AI. I enjoy solving complex engineering problems, building reliable software, and exploring how AI can make applications smarter and more effective. I'm AI-forward, optimistic, and focused on using AI to create positive impact. Let's build something impactful together!";