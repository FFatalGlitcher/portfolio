/*
  Всё содержимое сайта собрано здесь — на трёх языках: ru, en, uk.
  Язык по умолчанию — english. Посетитель переключает язык кнопками EN / RU / UA в шапке.
  Меняйте тексты в кавычках, сохраняйте файл и обновляйте страницу.
  Пустая строка "" значит «не показывать».
  Поля с пометкой «заготовка» замените на реальные данные перед публикацией.
*/
(function () {
  // Общие данные для всех языков.
  var contacts = {
    telegram: "",     // Например: "https://t.me/username"
    email: "",        // Например: "hello@example.com"
    whatsapp: "",     // Например: "https://wa.me/79000000000"
    phoneDisplay: "", // Как показывать номер: "+7 900 000-00-00"
    phoneLink: "",    // Номер для звонка: "+79000000000"
    github: ""        // Например: "https://github.com/username"
  };
  var stack = ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Node.js", "Python", "PostgreSQL", "Docker", "Git"];

  var ru = {
    brand: {
      mark: "Р.",                       // Рукописный знак в шапке и подвале
      name: "Портфолио веб-инженера"    // Название для подвала и поиска
    },
    seo: {
      title: "Веб-инженер — сайты и веб-приложения для бизнеса",
      description: "Портфолио веб-инженера: сайты и веб-приложения от идеи и макета до запуска на хостинге. Кейсы, подход к работе и контакты."
    },
    // Короткие надписи интерфейса: меню, кнопки, подписи.
    ui: {
      skip: "К содержанию",
      home: "На главную",
      navAria: "Разделы",
      navAbout: "Обо мне", navMethod: "Подход", navWork: "Работы", navContact: "Контакты",
      ctaWrite: "Написать",
      menu: "Меню", menuAria: "Меню сайта", menuStory: "Бесконечность",
      storyAria: "Бесконечность", storyStep: "Форма",
      themeToDay: "Включить дневной режим", themeToNight: "Включить ночной режим",
      close: "Закрыть", openSite: "Открыть сайт",
      factTask: "Задача", factSolution: "Решение", factResult: "Результат",
      caseOpen: "Открыть кейс: ",
      tg: "Написать в Telegram", call: "Позвонить",
      viewCase: "Смотреть кейс", footerTop: "Наверх",
      levels: { hero: "Знакомство", about: "Обо мне", method: "Подход", work: "Работы", story: "Бесконечность", contact: "Финал" }
    },
    // Текст на летающих панелях в hero.
    cards: [
      { tag: "шиномонтаж", title: "Записаться за 30 секунд" },
      { tag: "студия", title: "Сайт-визитка для мастеров" },
      { tag: "кафе", title: "Тёплый кофе рядом с домом" },
      { tag: "доставка", title: "Свежие продукты к ужину" },
      { tag: "барбершоп", title: "Онлайн-запись без звонков" },
      { tag: "портфолио", title: "Работы, которые говорят" }
    ],
    // Надписи внутри рисунков-заготовок кейсов.
    mocks: {
      booking: { tag: "барбершоп", title: "Стрижка без ожидания", book: "Записаться", label: "Выберите время", confirm: "Подтвердить" },
      shop: { tag: "обжарка недели", title: "Кофе к вашему столу", prices: ["690 ₽", "890 ₽", "1 190 ₽"] }
    },
    hero: {
      kicker: "Веб-инженер · fullstack · сайты и приложения",
      title: ["Проектирую.", "Строю.", "Запускаю."], // Последняя строка выделяется цветом.
      invite: { text: "Есть идея?", accent: "Давайте её сделаем." },
      intro: "Адаптивные сайты и веб-приложения для услуг: от идеи и макета до запуска на хостинге.",
      primary: { label: "Смотреть работы", href: "#work" },
      secondary: { label: "Обсудить проект", href: "#contact" },
      scrollHint: "Листайте — путь начинается",
      availability: "" // Например: "Свободен для новых проектов"
    },
    about: {
      kicker: "Обо мне",
      lead: "Я — веб-инженер,",
      accent: "который доводит до запуска.",
      paragraphs: [
        "Делаю сайты и веб-приложения для малого бизнеса и специалистов: продумываю структуру, собираю интерфейс, пишу серверную часть и запускаю проект на хостинге.",
        "Мне важно, чтобы сайт был понятным с первого экрана, быстро открывался на телефоне и приносил заявки. Без лишних слов и сложных настроек для владельца.",
        "Люблю спокойные, тёплые решения: аккуратная типографика, ясные кнопки, честные тексты. И чтобы за всем этим стоял крепкий код."
      ],
      stackLabel: "Что использую"
    },
    method: {
      kicker: "Подход",
      title: "Как я работаю.",
      subtitle: "Думаю ясно. Делаю аккуратно. Сдаю вовремя. Без лишних этапов — только короткий цикл, который приводит к результату.",
      statement: {
        before: "Хороший сайт — это не украшение, а ",
        accent: "рабочий инструмент.",
        after: " Он должен приносить заявки и не отнимать у вас время."
      },
      inputs: [
        { title: "Задача и цель", text: "Понимаю, что нужно бизнесу и его клиенту." },
        { title: "Смысл и тексты", text: "Собираю структуру и главные сообщения." }
      ],
      hub: { title: "Инженер", sub: "ядро проекта" },
      outputs: [
        { title: "Дизайн и структура", text: "Понятные экраны и спокойная типографика." },
        { title: "Вёрстка и код", text: "Быстро открывается на любом устройстве." },
        { title: "Запуск и поддержка", text: "Домен, хостинг и спокойная работа после." }
      ],
      techTitle: "Инструменты"
    },
    works: {
      kicker: "Избранные работы",
      title: "Работы, в которых всё работает.",
      subtitle: "Три примера: от сайта-визитки до веб-приложения. Нажмите «Смотреть кейс», чтобы узнать задачу и решение.",
      /*
        Проекты ниже — заготовки (placeholder: true). Замените их на свои работы.
        Поля:
          title, category, tags, year, description — карточка кейса;
          image — путь к скриншоту (например "images/my-project.jpg");
          mock — если картинки нет: "booking" или "shop" (рисунок интерфейса кодом);
          tone — цвет фона карточки: "amber", "green" или "cream";
          url — ссылка на живой сайт (кнопка появится в окне кейса);
          details: { task, solution, result } — блоки внутри окна кейса.
      */
      items: [
        {
          id: "tire", index: "01", title: "Сайт шиномонтажа", category: "Сайт-визитка",
          tags: ["HTML", "CSS", "JavaScript"], year: "2025", tone: "amber",
          description: "Одностраничный сайт для шиномонтажа: услуги, цены, кнопки звонка и мессенджеров. Три темы оформления и быстрый первый экран.",
          image: "images/site-tire.jpg", mock: "", url: "", placeholder: true,
          details: {
            task: "Шиномонтажу нужен был простой сайт, чтобы клиенты находили услуги и цены и сразу звонили.",
            solution: "Собрал одностраничный сайт на чистых HTML, CSS и JavaScript: расписание, прайс, кнопки звонка и мессенджеров, переключение темы.",
            result: "Сайт быстро открывается даже на слабом интернете и удобно смотрится с телефона. Добавьте сюда реальные отзывы и ссылку."
          }
        },
        {
          id: "booking", index: "02", title: "Запись для барбершопа", category: "Веб-приложение",
          tags: ["React", "Node.js", "PostgreSQL"], year: "2026", tone: "green",
          description: "Онлайн-запись без звонков: клиент выбирает мастера, день и время, а администратор видит расписание в одном окне.",
          image: "", mock: "booking", url: "", placeholder: true,
          details: {
            task: "Убрать запись по телефону: администратор тратил на неё до двух часов в день.",
            solution: "Календарь записи, личный кабинет мастера и уведомления в Telegram. Расписание обновляется в реальном времени.",
            result: "Клиенты записываются сами, администратор только подтверждает визиты. Заготовка кейса — замените на реальные цифры."
          }
        },
        {
          id: "shop", index: "03", title: "Кофейня с доставкой", category: "Интернет-магазин",
          tags: ["Next.js", "Node.js", "Docker"], year: "2026", tone: "cream",
          description: "Витрина кофейни: карточки товаров, корзина и оформление заказа. Обжарка обновляется из админки, доставка считается по району.",
          image: "", mock: "shop", url: "", placeholder: true,
          details: {
            task: "Продавать кофе в зёрнах и подписку на обжарку без сторонних площадок.",
            solution: "Витрина с корзиной, оплатой и админкой для ассортимента. Сборка и запуск в Docker, чтобы переносить сайт было просто.",
            result: "Заказы приходят в Telegram, а витрину можно обновить за пару минут. Заготовка кейса — замените на свои данные."
          }
        }
      ]
    },
    // Экран-нарратив: частицы меняют форму по мере прокрутки, поверх — фразы.
    story: {
      phrases: ["Сначала — идея.", "Потом — форма и код.", "Дальше — запуск.", "И продукт, который работает на вас."]
    },
    contact: {
      kicker: "Финал · уровень 06",
      titleTop: "Расскажите о задаче —",
      titleAccent: "предложу решение.",
      text: "Напишите пару слов о проекте: чем занимаетесь и что хочется получить. Отвечу и подскажу, с чего начать.",
      hintEmpty: "Контакты пока не заполнены. Укажите ссылки в поле contacts в файле config.js — кнопки появятся здесь сами."
    },
    footer: {
      note: "Сделано вручную: HTML, CSS и немного кода.",
      top: "Наверх"
    }
  };

  var en = {
    brand: { mark: "R.", name: "Web engineer portfolio" },
    seo: {
      title: "Web engineer — websites and web apps for business",
      description: "Portfolio of a web engineer: websites and web apps from idea and layout to launch. Case studies, work process and contacts."
    },
    ui: {
      skip: "Skip to content",
      home: "Go to home",
      navAria: "Sections",
      navAbout: "About", navMethod: "Process", navWork: "Work", navContact: "Contacts",
      ctaWrite: "Write me",
      menu: "Menu", menuAria: "Site menu", menuStory: "Infinity",
      storyAria: "Infinity", storyStep: "Shape",
      themeToDay: "Turn on day mode", themeToNight: "Turn on night mode",
      close: "Close", openSite: "Open site",
      factTask: "Task", factSolution: "Solution", factResult: "Result",
      caseOpen: "Open case: ",
      tg: "Message on Telegram", call: "Call",
      viewCase: "View case", footerTop: "Back to top",
      levels: { hero: "Intro", about: "About", method: "Process", work: "Work", story: "Infinity", contact: "Finale" }
    },
    cards: [
      { tag: "tire service", title: "Book in 30 seconds" },
      { tag: "studio", title: "A card site for makers" },
      { tag: "café", title: "Warm coffee near home" },
      { tag: "delivery", title: "Fresh food for dinner" },
      { tag: "barbershop", title: "Online booking, no calls" },
      { tag: "portfolio", title: "Work that speaks" }
    ],
    mocks: {
      booking: { tag: "barbershop", title: "A haircut without the wait", book: "Book", label: "Pick a time", confirm: "Confirm" },
      shop: { tag: "roast of the week", title: "Coffee to your table", prices: ["$9", "$12", "$16"] }
    },
    hero: {
      kicker: "Web engineer · fullstack · websites and apps",
      title: ["I design.", "I build.", "I launch."],
      invite: { text: "Have an idea?", accent: "Let's make it." },
      intro: "Responsive websites and web apps for service businesses: from idea and layout to launch.",
      primary: { label: "See my work", href: "#work" },
      secondary: { label: "Discuss a project", href: "#contact" },
      scrollHint: "Scroll — the path begins",
      availability: ""
    },
    about: {
      kicker: "About me",
      lead: "I'm a web engineer",
      accent: "who ships to launch.",
      paragraphs: [
        "I build websites and web apps for small businesses and specialists: I plan the structure, build the interface, write the server side and launch the project.",
        "I want the site to be clear from the first screen, open fast on a phone and bring in requests. No filler words and no complex settings for the owner.",
        "I like calm, warm solutions: neat typography, clear buttons, honest copy. And solid code behind all of it."
      ],
      stackLabel: "What I use"
    },
    method: {
      kicker: "Process",
      title: "How I work.",
      subtitle: "I think clearly. I build neatly. I deliver on time. No extra steps — just a short cycle that leads to a result.",
      statement: {
        before: "A good website is not a decoration, it is a ",
        accent: "working tool.",
        after: " It must bring in requests and not take your time."
      },
      inputs: [
        { title: "Task and goal", text: "I learn what the business and its client need." },
        { title: "Meaning and copy", text: "I build the structure and the key messages." }
      ],
      hub: { title: "Engineer", sub: "project core" },
      outputs: [
        { title: "Design and structure", text: "Clear screens and calm typography." },
        { title: "Layout and code", text: "Loads fast on any device." },
        { title: "Launch and support", text: "Domain, hosting and smooth work after." }
      ],
      techTitle: "Tools"
    },
    works: {
      kicker: "Selected work",
      title: "Work where everything works.",
      subtitle: "Three examples: from a one-page site to a web app. Press «View case» to see the task and the solution.",
      items: [
        {
          id: "tire", index: "01", title: "Tire service website", category: "One-page site",
          tags: ["HTML", "CSS", "JavaScript"], year: "2025", tone: "amber",
          description: "A one-page site for a tire service: services, prices, call and chat buttons. Three colour themes and a fast first screen.",
          image: "images/site-tire.jpg", mock: "", url: "", placeholder: true,
          details: {
            task: "The tire service needed a simple site so clients could find services and prices and call right away.",
            solution: "Built a one-page site with plain HTML, CSS and JavaScript: opening hours, price list, call and chat buttons, theme switch.",
            result: "The site opens fast even on a slow connection and looks good on a phone. Add real reviews and a live link here."
          }
        },
        {
          id: "booking", index: "02", title: "Barbershop booking", category: "Web app",
          tags: ["React", "Node.js", "PostgreSQL"], year: "2026", tone: "green",
          description: "Online booking without calls: a client picks a barber, a day and a time, and the manager sees the schedule in one window.",
          image: "", mock: "booking", url: "", placeholder: true,
          details: {
            task: "Remove phone booking: the manager spent up to two hours a day on it.",
            solution: "A booking calendar, a barber account and Telegram notifications. The schedule updates in real time.",
            result: "Clients book by themselves, the manager only confirms visits. This case is a placeholder — replace it with real numbers."
          }
        },
        {
          id: "shop", index: "03", title: "Coffee shop with delivery", category: "Online store",
          tags: ["Next.js", "Node.js", "Docker"], year: "2026", tone: "cream",
          description: "A coffee shop storefront: product cards, a cart and checkout. The roast list comes from an admin panel, delivery is priced by district.",
          image: "", mock: "shop", url: "", placeholder: true,
          details: {
            task: "Sell bean coffee and a roast subscription without third-party marketplaces.",
            solution: "A storefront with a cart, payment and an admin panel for the range. Built and run in Docker so the site is easy to move.",
            result: "Orders arrive in Telegram and the storefront can be updated in a couple of minutes. This case is a placeholder — replace it with your data."
          }
        }
      ]
    },
    story: {
      phrases: ["First — an idea.", "Then — form and code.", "Then — launch.", "And a product that works for you."]
    },
    contact: {
      kicker: "Finale · level 06",
      titleTop: "Tell me about your task —",
      titleAccent: "I'll suggest a solution.",
      text: "Write a few words about the project: what you do and what you want to get. I will reply and suggest where to start.",
      hintEmpty: "Contacts are not filled yet. Add links to the contacts field in config.js — the buttons will appear here."
    },
    footer: {
      note: "Made by hand: HTML, CSS and a bit of code.",
      top: "Back to top"
    }
  };

  var uk = {
    brand: { mark: "Р.", name: "Портфоліо веб-інженера" },
    seo: {
      title: "Веб-інженер — сайти та веб-застосунки для бізнесу",
      description: "Портфоліо веб-інженера: сайти та веб-застосунки від ідеї та макета до запуску. Кейси, підхід до роботи та контакти."
    },
    ui: {
      skip: "До змісту",
      home: "На головну",
      navAria: "Розділи",
      navAbout: "Про мене", navMethod: "Підхід", navWork: "Роботи", navContact: "Контакти",
      ctaWrite: "Написати",
      menu: "Меню", menuAria: "Меню сайту", menuStory: "Нескінченність",
      storyAria: "Нескінченність", storyStep: "Форма",
      themeToDay: "Увімкнути денний режим", themeToNight: "Увімкнути нічний режим",
      close: "Закрити", openSite: "Відкрити сайт",
      factTask: "Завдання", factSolution: "Рішення", factResult: "Результат",
      caseOpen: "Відкрити кейс: ",
      tg: "Написати в Telegram", call: "Зателефонувати",
      viewCase: "Дивитися кейс", footerTop: "Догори",
      levels: { hero: "Знайомство", about: "Про мене", method: "Підхід", work: "Роботи", story: "Нескінченність", contact: "Фінал" }
    },
    cards: [
      { tag: "шиномонтаж", title: "Записатися за 30 секунд" },
      { tag: "студія", title: "Сайт-візитівка для майстрів" },
      { tag: "кафе", title: "Тепла кава поруч із домом" },
      { tag: "доставка", title: "Свіжі продукти до вечері" },
      { tag: "барбершоп", title: "Онлайн-запис без дзвінків" },
      { tag: "портфоліо", title: "Роботи, які говорять" }
    ],
    mocks: {
      booking: { tag: "барбершоп", title: "Стрижка без очікування", book: "Записатися", label: "Оберіть час", confirm: "Підтвердити" },
      shop: { tag: "обсмаження тижня", title: "Кава до вашого столу", prices: ["690 ₴", "890 ₴", "1 190 ₴"] }
    },
    hero: {
      kicker: "Веб-інженер · fullstack · сайти та застосунки",
      title: ["Проєктую.", "Будую.", "Запускаю."],
      invite: { text: "Є ідея?", accent: "Давайте її зробимо." },
      intro: "Адаптивні сайти та веб-застосунки для послуг: від ідеї та макета до запуску на хостингу.",
      primary: { label: "Дивитися роботи", href: "#work" },
      secondary: { label: "Обговорити проєкт", href: "#contact" },
      scrollHint: "Гортайте — шлях починається",
      availability: ""
    },
    about: {
      kicker: "Про мене",
      lead: "Я — веб-інженер,",
      accent: "який доводить до запуску.",
      paragraphs: [
        "Роблю сайти та веб-застосунки для малого бізнесу й фахівців: продумую структуру, збираю інтерфейс, пишу серверну частину та запускаю проєкт на хостингу.",
        "Мені важливо, щоб сайт був зрозумілим з першого екрана, швидко відкривався на телефоні та приносив заявки. Без зайвих слів і складних налаштувань для власника.",
        "Люблю спокійні, теплі рішення: охайна типографіка, зрозумілі кнопки, чесні тексти. І щоб за всім цим стояв міцний код."
      ],
      stackLabel: "Що використовую"
    },
    method: {
      kicker: "Підхід",
      title: "Як я працюю.",
      subtitle: "Думаю ясно. Роблю охайно. Здаю вчасно. Без зайвих етапів — лише короткий цикл, що приводить до результату.",
      statement: {
        before: "Хороший сайт — це не прикраса, а ",
        accent: "робочий інструмент.",
        after: " Він має приносити заявки й не забирати у вас час."
      },
      inputs: [
        { title: "Завдання та мета", text: "Розумію, що потрібно бізнесу та його клієнту." },
        { title: "Сенс і тексти", text: "Збираю структуру та головні повідомлення." }
      ],
      hub: { title: "Інженер", sub: "ядро проєкту" },
      outputs: [
        { title: "Дизайн і структура", text: "Зрозумілі екрани та спокійна типографіка." },
        { title: "Верстка і код", text: "Швидко відкривається на будь-якому пристрої." },
        { title: "Запуск і підтримка", text: "Домен, хостинг і спокійна робота після." }
      ],
      techTitle: "Інструменти"
    },
    works: {
      kicker: "Вибрані роботи",
      title: "Роботи, у яких усе працює.",
      subtitle: "Три приклади: від сайту-візитівки до веб-застосунку. Натисніть «Дивитися кейс», щоб дізнатися завдання та рішення.",
      items: [
        {
          id: "tire", index: "01", title: "Сайт шиномонтажу", category: "Сайт-візитівка",
          tags: ["HTML", "CSS", "JavaScript"], year: "2025", tone: "amber",
          description: "Односторінковий сайт для шиномонтажу: послуги, ціни, кнопки дзвінка та месенджерів. Три теми оформлення і швидкий перший екран.",
          image: "images/site-tire.jpg", mock: "", url: "", placeholder: true,
          details: {
            task: "Шиномонтажу потрібен був простий сайт, щоб клієнти знаходили послуги й ціни та одразу телефонували.",
            solution: "Зібрав односторінковий сайт на чистих HTML, CSS і JavaScript: графік роботи, прайс, кнопки дзвінка та месенджерів, перемикання теми.",
            result: "Сайт швидко відкривається навіть на повільному інтернеті та зручно виглядає з телефону. Додайте сюди реальні відгуки та посилання."
          }
        },
        {
          id: "booking", index: "02", title: "Запис для барбершопу", category: "Веб-застосунок",
          tags: ["React", "Node.js", "PostgreSQL"], year: "2026", tone: "green",
          description: "Онлайн-запис без дзвінків: клієнт обирає майстра, день і час, а адміністратор бачить розклад в одному вікні.",
          image: "", mock: "booking", url: "", placeholder: true,
          details: {
            task: "Прибрати запис по телефону: адміністратор витрачав на нього до двох годин на день.",
            solution: "Календар запису, особистий кабінет майстра та сповіщення в Telegram. Розклад оновлюється в реальному часі.",
            result: "Клієнти записуються самі, адміністратор лише підтверджує візити. Заготівка кейса — замініть на реальні цифри."
          }
        },
        {
          id: "shop", index: "03", title: "Кав'ярня з доставкою", category: "Інтернет-магазин",
          tags: ["Next.js", "Node.js", "Docker"], year: "2026", tone: "cream",
          description: "Вітрина кав'ярні: картки товарів, кошик і оформлення замовлення. Обсмаження оновлюється з адмінки, доставка рахується за районом.",
          image: "", mock: "shop", url: "", placeholder: true,
          details: {
            task: "Продавати каву в зернах і підписку на обсмаження без сторонніх майданчиків.",
            solution: "Вітрина з кошиком, оплатою та адмінкою для асортименту. Збірка й запуск у Docker, щоб переносити сайт було просто.",
            result: "Замовлення приходять у Telegram, а вітрину можна оновити за пару хвилин. Заготівка кейса — замініть на свої дані."
          }
        }
      ]
    },
    story: {
      phrases: ["Спочатку — ідея.", "Потім — форма і код.", "Далі — запуск.", "І продукт, який працює на вас."]
    },
    contact: {
      kicker: "Фінал · рівень 06",
      titleTop: "Розкажіть про завдання —",
      titleAccent: "запропоную рішення.",
      text: "Напишіть кілька слів про проєкт: чим займаєтеся і що хочете отримати. Відповім і підкажу, з чого почати.",
      hintEmpty: "Контакти поки не заповнені. Вкажіть посилання в полі contacts у файлі config.js — кнопки з'являться тут самі."
    },
    footer: {
      note: "Зроблено вручну: HTML, CSS і трохи коду.",
      top: "Догори"
    }
  };

  [ru, en, uk].forEach(function (l) {
    l.contacts = contacts;
    l.about.stack = stack;
    l.method.tech = stack;
  });

  window.SITE_LOCALES = { ru: ru, en: en, uk: uk };
  window.SITE_CONFIG = ru; // старый способ доступа: русская версия
})();
