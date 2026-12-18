// Predefined sample question bank used ONLY when the AI API is not configured
// (or when the learner explicitly chooses the sample bank after an AI error).
// Every entry: [question, [optionA, optionB, optionC, optionD], correctIndex, explanation]

const RAW = {
  Mathematics: {
    Easy: [
      ['What is 7 + 8?', ['13', '14', '15', '16'], 2, '7 + 8 = 15.'],
      ['What is 12 × 4?', ['36', '44', '48', '52'], 2, '12 × 4 = 48 (12 × 4 = 40 + 8).'],
      ['What is 25% of 80?', ['15', '20', '25', '40'], 1, '25% is one quarter, and 80 ÷ 4 = 20.'],
      ['Simplify 3/6.', ['1/3', '1/2', '2/3', '3/2'], 1, 'Divide numerator and denominator by 3: 3÷3 = 1 and 6÷3 = 2, so 3/6 = 1/2.'],
      ['What is the area of a rectangle 5 cm long and 4 cm wide?', ['9 cm²', '18 cm²', '20 cm²', '24 cm²'], 2, 'Area = length × width = 5 × 4 = 20 cm².'],
      ['Find the next number: 2, 4, 8, 16, ___', ['20', '24', '30', '32'], 3, 'Each number is doubled: 16 × 2 = 32.'],
      ['Solve for x: x + 5 = 12', ['5', '6', '7', '17'], 2, 'Subtract 5 from both sides: x = 12 − 5 = 7.'],
      ['Which of these numbers is prime?', ['4', '6', '9', '2'], 3, 'A prime has exactly two factors, 1 and itself. 2 is prime; 4, 6 and 9 are composite.'],
      ['What is 3³ (3 cubed)?', ['6', '9', '27', '81'], 2, '3³ = 3 × 3 × 3 = 27.'],
      ['What is the perimeter of a square with side 6 cm?', ['12 cm', '18 cm', '24 cm', '36 cm'], 2, 'Perimeter = 4 × side = 4 × 6 = 24 cm.'],
    ],
    Medium: [
      ['Solve for x: 2x + 3 = 11', ['2', '4', '5', '7'], 1, 'Subtract 3: 2x = 8. Divide by 2: x = 4.'],
      ['What is the area of a circle with radius 7 cm? (Use π ≈ 22/7)', ['44 cm²', '144 cm²', '154 cm²', '308 cm²'], 2, 'Area = πr² = (22/7) × 7 × 7 = 154 cm².'],
      ['What is the slope of the line through (1, 2) and (3, 6)?', ['1/2', '2', '3', '4'], 1, 'Slope = (6 − 2)/(3 − 1) = 4/2 = 2.'],
      ['A price rises from 40 to 50. What is the percentage increase?', ['10%', '20%', '25%', '30%'], 2, 'Increase = 10; percentage = (10/40) × 100 = 25%.'],
      ['What is the LCM of 12 and 18?', ['6', '24', '36', '72'], 2, 'Multiples of 18: 18, 36, 54… 36 is the first one also divisible by 12.'],
      ['What is 2⁵?', ['10', '16', '25', '32'], 3, '2⁵ = 2 × 2 × 2 × 2 × 2 = 32.'],
      ['Factorise x² − 9.', ['(x − 3)(x − 3)', '(x − 3)(x + 3)', '(x − 9)(x + 1)', '(x + 9)(x − 1)'], 1, 'This is a difference of squares: a² − b² = (a − b)(a + b), with a = x and b = 3.'],
      ['If 3 pencils cost ₹18, how much do 5 pencils cost?', ['₹24', '₹28', '₹30', '₹36'], 2, 'One pencil costs 18 ÷ 3 = ₹6, so 5 pencils cost 5 × 6 = ₹30.'],
      ['Simplify (2x)(3x²).', ['5x³', '6x²', '6x³', '6x'], 2, 'Multiply the coefficients (2 × 3 = 6) and add exponents of x (1 + 2 = 3): 6x³.'],
      ['Solve x² = 49.', ['x = 7 only', 'x = −7 only', 'x = ±7', 'x = ±14'], 2, 'Taking the square root gives two solutions: x = 7 or x = −7, written x = ±7.'],
    ],
    Hard: [
      ['What is the derivative of x³ with respect to x?', ['3x²', 'x²', '3x³', 'x⁴/4'], 0, 'Power rule: d/dx(xⁿ) = n·x^(n−1), so d/dx(x³) = 3x².'],
      ['What is ∫ 2x dx?', ['2 + C', 'x² + C', '2x² + C', 'x²/2 + C'], 1, '∫ 2x dx = 2·(x²/2) + C = x² + C.'],
      ['What are the roots of x² − 5x + 6 = 0?', ['1 and 6', '2 and 3', '−2 and −3', '−1 and −6'], 1, 'Factor: (x − 2)(x − 3) = 0, so x = 2 or x = 3.'],
      ['What is the value of sin 30°?', ['1/2', '√3/2', '√2/2', '1'], 0, 'sin 30° = 1/2 is one of the standard exact trigonometric values.'],
      ['What is lim(x→0) (sin x)/x?', ['0', '1', '∞', 'Does not exist'], 1, 'A standard limit: as x approaches 0, (sin x)/x approaches 1.'],
      ['What is the sum of the first 10 natural numbers?', ['45', '50', '55', '100'], 2, 'Sum = n(n+1)/2 = 10 × 11 / 2 = 55.'],
      ['What is the determinant of the matrix [[2, 1], [3, 4]]?', ['5', '8', '11', '−5'], 0, 'det = (2)(4) − (1)(3) = 8 − 3 = 5.'],
      ['A fair coin is tossed twice. What is the probability of two heads?', ['1/2', '1/3', '1/4', '2/3'], 2, 'The 4 equally likely outcomes are HH, HT, TH, TT; only HH works, so 1/4.'],
      ['What is log₁₀(1000)?', ['2', '3', '10', '100'], 1, 'log₁₀(1000) asks 10 to what power gives 1000: 10³ = 1000, so the answer is 3.'],
      ['Matrix A is 2×3 and matrix B is 3×4. What is the size of the product AB?', ['2×3', '3×3', '2×4', '4×2'], 2, 'The product of an (m×n) and an (n×p) matrix is (m×p): 2×3 times 3×4 gives 2×4.'],
    ],
  },
  Science: {
    Easy: [
      ['At what temperature does pure water freeze at normal atmospheric pressure?', ['0°C', '10°C', '32°C', '100°C'], 0, 'Pure water freezes at 0°C (32°F) and boils at 100°C at sea level.'],
      ['What is the chemical symbol for oxygen?', ['O', 'Ox', 'O₂', 'Om'], 0, 'The symbol for the element oxygen is O; O₂ is the oxygen molecule.'],
      ['Which green pigment in plants helps them make food?', ['Haemoglobin', 'Chlorophyll', 'Carotene', 'Keratin'], 1, 'Chlorophyll in chloroplasts absorbs light energy for photosynthesis.'],
      ['The Sun is best described as a —', ['planet', 'star', 'comet', 'moon'], 1, 'The Sun is a star — a huge ball of hot gas that produces its own light.'],
      ['Which organ pumps blood around the body?', ['Lungs', 'Liver', 'Heart', 'Kidney'], 2, 'The heart is a muscular pump that pushes blood through the circulatory system.'],
      ['Which state of matter has a definite shape and a definite volume?', ['Solid', 'Liquid', 'Gas', 'Plasma'], 0, 'In a solid, particles are tightly packed in fixed positions, so both shape and volume stay fixed.'],
      ['Animals that eat only plants are called —', ['carnivores', 'herbivores', 'omnivores', 'decomposers'], 1, 'Herbivores eat plants; carnivores eat animals; omnivores eat both.'],
      ['Which force pulls objects toward the Earth?', ['Friction', 'Magnetism', 'Gravity', 'Tension'], 2, 'Gravity is the attractive force between masses; Earth pulls objects toward its centre.'],
      ['Which gas do plants take in from the air to make food?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], 2, 'Plants use carbon dioxide and water, with light energy, to make glucose and release oxygen.'],
      ['Which is the largest planet in our solar system?', ['Saturn', 'Jupiter', 'Earth', 'Mars'], 1, 'Jupiter is the largest planet — its mass is greater than all the other planets combined.'],
    ],
    Medium: [
      ['What is the basic unit of life?', ['Tissue', 'Cell', 'Organ', 'Atom'], 1, 'All living organisms are made of cells; the cell is the smallest unit that can carry out life processes.'],
      ['What is the chemical formula of water?', ['H₂O', 'CO₂', 'O₂', 'H₂O₂'], 0, 'A water molecule has two hydrogen atoms bonded to one oxygen atom: H₂O.'],
      ['Which part of the cell contains the genetic material?', ['Cytoplasm', 'Nucleus', 'Cell membrane', 'Vacuole'], 1, 'DNA is stored in the nucleus, which also controls the cell\'s activities.'],
      ["Newton's first law of motion is also known as the law of —", ['acceleration', 'inertia', 'gravitation', 'action-reaction'], 1, 'The first law says an object keeps its state of rest or uniform motion unless acted on by a net force — the law of inertia.'],
      ["Which gas is the most abundant in Earth's atmosphere?", ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'], 2, 'Nitrogen makes up about 78% of the air; oxygen is about 21%.'],
      ['Which process do green plants use to make their own food?', ['Respiration', 'Photosynthesis', 'Transpiration', 'Digestion'], 1, 'Photosynthesis converts light energy into chemical energy stored in glucose.'],
      ['What is the SI unit of electric current?', ['Volt', 'Ohm', 'Ampere', 'Watt'], 2, 'Electric current is measured in amperes (A); volt is potential difference and ohm is resistance.'],
      ['Which blood cells help the body fight infection?', ['Red blood cells', 'White blood cells', 'Platelets', 'Plasma cells'], 1, 'White blood cells (leukocytes) defend the body against pathogens.'],
      ['The speed of light in a vacuum is approximately —', ['3 × 10⁵ m/s', '3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s'], 2, 'Light travels at about 3 × 10⁸ metres per second (300,000 km/s).'],
      ['What is the pH of a neutral solution at 25°C?', ['0', '7', '10', '14'], 1, 'Pure water is neutral with pH 7; below 7 is acidic, above 7 is basic.'],
    ],
    Hard: [
      ['Which organelle is called the "powerhouse of the cell"?', ['Nucleus', 'Ribosome', 'Mitochondrion', 'Golgi body'], 2, 'Mitochondria produce most of the cell\'s ATP through cellular respiration.'],
      ["Which formula represents Newton's second law of motion?", ['F = mv', 'F = ma', 'E = mc²', 'P = VI'], 1, 'Force equals mass times acceleration: F = ma.'],
      ['Which subatomic particle carries a negative charge?', ['Proton', 'Neutron', 'Electron', 'Photon'], 2, 'Electrons are negatively charged; protons are positive and neutrons are neutral.'],
      ['The double-helix structure of DNA was described by —', ['Watson and Crick', 'Mendel and Darwin', 'Pasteur and Koch', 'Curie and Einstein'], 0, 'James Watson and Francis Crick published the double-helix model of DNA in 1953, using work including Rosalind Franklin\'s data.'],
      ['The half-life of carbon-14 is about —', ['573 years', '5,730 years', '57,300 years', '570,000 years'], 1, 'Carbon-14 decays with a half-life of roughly 5,730 years, which is why it is used to date once-living material up to tens of thousands of years old.'],
      ['Which law states that energy can neither be created nor destroyed, only changed from one form to another?', ['Newton\'s third law', 'First law of thermodynamics', 'Ohm\'s law', 'Boyle\'s law'], 1, 'The first law of thermodynamics is the conservation of energy.'],
      ['The atomic number of an element equals the number of —', ['neutrons', 'protons', 'electrons and neutrons', 'nucleons'], 1, 'Atomic number = number of protons in the nucleus, which defines the element.'],
      ['Which process releases the energy of the Sun?', ['Nuclear fission', 'Nuclear fusion', 'Combustion', 'Radioactive decay'], 1, 'In the Sun, hydrogen nuclei fuse into helium, releasing vast amounts of energy (nuclear fusion).'],
      ['What is the approximate acceleration due to gravity at Earth\'s surface?', ['1.6 m/s²', '9.8 m/s²', '18.6 m/s²', '98 m/s²'], 1, 'Standard gravity is about 9.8 metres per second squared (often rounded to 10 m/s² for estimates).'],
      ['Which blood type is known as the universal donor for red blood cells?', ['AB positive', 'A negative', 'O negative', 'B positive'], 2, 'O negative red cells carry no A, B or Rh antigens, so they can be given to almost any recipient in an emergency.'],
    ],
  },
  English: {
    Easy: [
      ['What is the plural of "child"?', ['childs', 'childes', 'children', 'childrens'], 2, '"Child" has the irregular plural "children".'],
      ['Which word is a noun in the sentence "The dog barks loudly"?', ['barks', 'loudly', 'dog', 'The'], 2, '"Dog" names a person, place or thing, so it is a noun.'],
      ['What is the past tense of "go"?', ['goed', 'gone', 'went', 'going'], 2, 'The simple past of "go" is "went" ("gone" is the past participle).'],
      ['Which word is the closest synonym of "happy"?', ['sad', 'joyful', 'tired', 'angry'], 1, 'A synonym has a similar meaning: "joyful" means happy.'],
      ['Choose the correct article: "___ apple a day keeps the doctor away."', ['A', 'An', 'The', 'No article'], 1, 'Use "an" before a vowel sound: an apple.'],
      ['Which sentence is grammatically correct?', ['She is reading a book.', 'She are reading a book.', 'She reading a book is.', 'She is read a book.'], 0, '"She is reading a book" uses the correct present continuous form (is + verb-ing).'],
      ['What is the opposite of "arrive"?', ['reach', 'depart', 'enter', 'come'], 1, 'To arrive is to reach a place; its antonym is to depart (leave).'],
      ['Which spelling is correct?', ['beutiful', 'beautiful', 'beautifull', 'beutifull'], 1, 'The correct spelling is "beautiful": b-e-a-u-t-i-f-u-l.'],
      ['Complete the sentence: "I ___ to school every day."', ['goes', 'going', 'go', 'gone'], 2, 'With "I" in the simple present we use the base verb: "I go".'],
      ['Which of these words is an adjective?', ['quickly', 'bright', 'run', 'table'], 1, '"Bright" describes a noun (a bright star), so it is an adjective.'],
    ],
    Medium: [
      ['Change to passive voice: "She wrote a letter."', ['A letter is written by her.', 'A letter was written by her.', 'A letter writes by her.', 'A letter has wrote by her.'], 1, 'Past simple passive = was/were + past participle: "A letter was written by her."'],
      ['Identify the adverb: "He runs quickly."', ['He', 'runs', 'quickly', 'None'], 2, '"Quickly" describes how he runs, so it is an adverb.'],
      ['Which of these is a simile?', ['Time is money.', 'As brave as a lion', 'The wind whispered.', 'The stars danced.'], 1, 'A simile compares using "like" or "as": as brave as a lion.'],
      ['What does the idiom "to let the cat out of the bag" mean?', ['To buy a pet', 'To reveal a secret', 'To escape quickly', 'To start a quarrel'], 1, 'It means to accidentally reveal a secret.'],
      ['Complete the sentence: "If I ___ rich, I would travel the world."', ['am', 'was', 'were', 'be'], 2, 'In second-conditionals, "were" is used for all subjects in formal grammar: If I were rich…'],
      ['Which word is an adjective in "A bright star shines"?', ['bright', 'star', 'shines', 'A'], 0, '"Bright" describes the star, so it is an adjective.'],
      ['Choose the correct sentence.', ['Neither of the answers are correct.', 'Neither of the answers is correct.', 'Neither of the answer is correct.', 'Neither of the answers were correct.'], 1, '"Neither" is singular, so it takes the singular verb "is".'],
      ['Complete the sentence: "He has been working here ___ 2010."', ['for', 'since', 'from', 'during'], 1, 'Use "since" with a starting point in time and "for" with a period of time.'],
      ['A person who loves books is called a —', ['bibliophile', 'philanthropist', 'linguist', 'cartographer'], 0, 'A bibliophile is a lover or collector of books.'],
      ['What is the turning point of a story called?', ['Exposition', 'Climax', 'Resolution', 'Prologue'], 1, 'The climax is the moment of greatest tension and the turning point of the plot.'],
    ],
    Hard: [
      ['Identify the figure of speech: "The wind whispered through the trees."', ['Simile', 'Personification', 'Hyperbole', 'Onomatopoeia'], 1, 'Personification gives human qualities (whispering) to a non-human thing (the wind).'],
      ['Which of these is a complex sentence?', ['I like tea.', 'I like tea, and she likes coffee.', 'Although it was raining, we went out.', 'Open the door.'], 2, 'A complex sentence has an independent clause plus a dependent clause: "Although it was raining" is dependent.'],
      ['What does "Machiavellian" mean?', ['Generous and kind', 'Cunning and manipulative', 'Honest and straightforward', 'Lazy and careless'], 1, 'It describes someone who is cunning, scheming and manipulates others for advantage, after Machiavelli\'s "The Prince".'],
      ['Identify the gerund: "Swimming is good exercise."', ['Swimming', 'is', 'good', 'exercise'], 0, '"Swimming" is a verb-ing form used as a noun (the subject), which is a gerund.'],
      ['Choose the sentence that is grammatically correct.', ['The jury have reached their verdict.', 'The jury has reached its verdict.', 'The jury has reached their verdicts.', 'The jury were reaching its verdict.'], 1, 'As a single collective body, "jury" takes the singular verb and the singular possessive "its".'],
      ['In "O Romeo, Romeo! wherefore art thou Romeo?", what does "wherefore" mean?', ['Where', 'Why', 'When', 'How'], 1, '"Wherefore" means "why": Juliet is asking why Romeo is a Montague.'],
      ['"The pen is mightier than the sword" uses which figure of speech?', ['Metonymy', 'Alliteration', 'Onomatopoeia', 'Litotes'], 0, 'Metonymy: "pen" stands for writing and "sword" stands for violence.'],
      ['Who wrote the novel "Pride and Prejudice"?', ['Charlotte Brontë', 'Jane Austen', 'Emily Dickinson', 'Mary Shelley'], 1, 'Jane Austen published "Pride and Prejudice" in 1813.'],
      ['Which sentence is correctly punctuated?', ['Its important to note however that the results vary.', "It's important to note, however, that the results vary.", "Its' important to note, however that the results vary.", "It's important to note, however that the results, vary."], 1, '"It\'s" = it is, and "however" used as an interrupting adverb is set off by commas.'],
      ['What is an oxymoron?', ['A comparison using like or as', 'A phrase combining contradictory terms', 'An exaggeration for effect', 'The repetition of initial sounds'], 1, 'An oxymoron joins contradictory words, e.g., "bittersweet" or "deafening silence".'],
    ],
  },
  'Computer Science': {
    Easy: [
      ['What does "CPU" stand for?', ['Central Processing Unit', 'Computer Personal Unit', 'Central Program Utility', 'Core Processing User'], 0, 'The CPU (Central Processing Unit) executes instructions and performs calculations.'],
      ['Which of these is an input device?', ['Monitor', 'Printer', 'Keyboard', 'Speaker'], 2, 'A keyboard sends data into the computer; the others output information.'],
      ['Which language is used to structure web pages?', ['HTML', 'SQL', 'Python', 'C++'], 0, 'HTML (HyperText Markup Language) defines the structure and content of web pages.'],
      ['Which symbol means "greater than"?', ['<', '>', '=', '!='], 1, '">" means greater than, while "<" means less than.'],
      ['Which device stores data permanently?', ['RAM', 'CPU', 'Hard disk', 'Cache'], 2, 'A hard disk (or SSD) keeps data even when the power is off; RAM and cache are volatile.'],
      ['How many bits are there in one byte?', ['4', '8', '16', '1024'], 1, 'One byte equals 8 bits.'],
      ['Which of these is a programming language?', ['Python', 'Google Chrome', 'Windows', 'HTTP'], 0, 'Python is a programming language; Chrome is a browser, Windows an OS and HTTP a protocol.'],
      ['Which keyboard shortcut copies selected text?', ['Ctrl + V', 'Ctrl + C', 'Ctrl + X', 'Ctrl + Z'], 1, 'Ctrl + C copies; Ctrl + V pastes; Ctrl + X cuts; Ctrl + Z undoes.'],
      ['What does "WWW" stand for?', ['World Wide Web', 'Web Wide World', 'World Web Wide', 'Wide World Web'], 0, 'WWW stands for the World Wide Web.'],
      ['Which of these is an operating system?', ['Microsoft Word', 'Windows', 'Photoshop', 'Google'], 1, 'Windows is an operating system; Word and Photoshop are applications.'],
    ],
    Medium: [
      ['Which data structure works on the LIFO (Last In, First Out) principle?', ['Queue', 'Stack', 'Array', 'Linked list'], 1, 'A stack removes the most recently added item first — Last In, First Out.'],
      ['What is the time complexity of binary search on a sorted array?', ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 1, 'Binary search halves the search range each step, giving O(log n).'],
      ['Which language is primarily used for interactive web pages in the browser?', ['JavaScript', 'SQL', 'C', 'Java'], 0, 'JavaScript runs in web browsers to make pages interactive.'],
      ['Which SQL command retrieves data from a table?', ['INSERT', 'UPDATE', 'SELECT', 'DELETE'], 2, 'SELECT queries rows from a database table.'],
      ['What is the binary representation of the decimal number 5?', ['100', '101', '110', '111'], 1, '5 = 4 + 1 = 1×2² + 0×2¹ + 1×2⁰ = 101₂.'],
      ['Which keyword defines a function in Python?', ['func', 'function', 'def', 'void'], 2, 'Python uses "def" to define a function, e.g. def greet():.'],
      ['What does "RAM" stand for?', ['Read Access Memory', 'Random Access Memory', 'Rapid Application Memory', 'Runtime Access Module'], 1, 'RAM is Random Access Memory — fast, volatile working memory.'],
      ['In object-oriented programming, bundling data and methods together in one unit is called —', ['Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'], 2, 'Encapsulation keeps an object\'s data and methods together and controls access to them.'],
      ['Which protocol is used to send email?', ['HTTP', 'SMTP', 'FTP', 'DNS'], 1, 'SMTP (Simple Mail Transfer Protocol) sends email; HTTP serves web pages, FTP transfers files.'],
      ['A "for" loop is typically used to —', ['repeat a block of code a set number of times', 'define a variable', 'store data permanently', 'connect to a database'], 0, 'A for loop repeats a block over a known range or sequence.'],
    ],
    Hard: [
      ['In most programming languages (C, Java, Python), an array index starts at —', ['0', '1', '-1', 'Depends on the array size'], 0, 'Array indexing starts at 0 in C, Java and Python (though some languages like MATLAB start at 1).'],
      ['Which stable divide-and-conquer sorting algorithm uses O(n) extra space and has O(n log n) worst-case time?', ['Bubble sort', 'Merge sort', 'Quick sort', 'Selection sort'], 1, 'Merge sort splits the array, sorts halves and merges them in O(n log n) worst case, and is stable.'],
      ['Which HTTP status code means "Not Found"?', ['200', '301', '404', '500'], 2, '404 means the requested resource was not found; 200 is OK, 301 redirect, 500 server error.'],
      ['In recursion, what is the "base case"?', ['The first function call', 'The condition that stops the recursion', 'The largest input', 'The return type'], 1, 'The base case ends the recursion so it does not run forever.'],
      ['Which normal form requires every non-key attribute to depend only on the primary key, removing transitive dependencies?', ['1NF', '2NF', '3NF', 'BCNF'], 2, 'Third Normal Form (3NF) removes transitive dependencies on non-key attributes.'],
      ['A hash collision occurs when —', ['two different keys map to the same index', 'a hash table runs out of memory', 'a key is null', 'the hash function returns a string'], 0, 'A collision happens when different keys produce the same hash index; it is handled by chaining or open addressing.'],
      ['Which type of memory loses its contents when power is switched off?', ['ROM', 'Hard disk', 'RAM', 'SSD'], 2, 'RAM is volatile — its contents disappear when power is removed; ROM, HDD and SSD keep data.'],
      ['What does TCP guarantee that UDP does not?', ['Faster delivery', 'Reliable, ordered delivery', 'Encryption', 'Smaller header size'], 1, 'TCP acknowledges and retransmits lost packets and delivers data in order; UDP does not.'],
      ['What is the time complexity of accessing an array element by index?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Arrays are stored contiguously, so accessing index i is a single constant-time lookup: O(1).'],
      ['What is a race condition?', ['A bug where two processes access shared data concurrently and the outcome depends on timing', 'A loop that never ends', 'A syntax error in a class', 'A slow database query'], 0, 'Race conditions occur when concurrent processes read/write shared data and the result depends on the order of execution.'],
    ],
  },
  'General Knowledge': {
    Easy: [
      ['How many continents are there on Earth?', ['5', '6', '7', '8'], 2, 'There are 7 continents: Asia, Africa, North America, South America, Antarctica, Europe and Australia/Oceania.'],
      ['What is the capital of France?', ['Lyon', 'Paris', 'Marseille', 'Nice'], 1, 'Paris is the capital of France.'],
      ['Which is the largest ocean on Earth?', ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'], 2, 'The Pacific Ocean is the largest and deepest ocean.'],
      ['How many days are there in a leap year?', ['364', '365', '366', '367'], 2, 'A leap year has 366 days, with 29 February added.'],
      ['Which planet is known as the Red Planet?', ['Venus', 'Mars', 'Jupiter', 'Mercury'], 1, 'Mars appears red because of iron oxide (rust) on its surface.'],
      ['Who wrote the play "Romeo and Juliet"?', ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'John Milton'], 1, 'William Shakespeare wrote "Romeo and Juliet" around 1595.'],
      ['Which is the largest country in the world by area?', ['Canada', 'China', 'Russia', 'United States'], 2, 'Russia is the largest country by area, covering over 17 million square kilometres.'],
      ['What is the national bird of India?', ['Peacock', 'Eagle', 'Swan', 'Parrot'], 0, 'The Indian peacock was declared the national bird of India in 1963.'],
      ['What is the currency of Japan?', ['Won', 'Yuan', 'Yen', 'Baht'], 2, 'Japan\'s currency is the Japanese yen (¥).'],
      ['Which organs do humans use to breathe?', ['Heart', 'Lungs', 'Kidneys', 'Liver'], 1, 'The lungs take in oxygen and remove carbon dioxide from the blood.'],
    ],
    Medium: [
      ['Which organization adopted the Sustainable Development Goals in 2015?', ['UNESCO', 'The United Nations', 'World Bank', 'NATO'], 1, 'All 193 UN member states adopted the 2030 Agenda and its 17 SDGs in 2015.'],
      ['How many Sustainable Development Goals (SDGs) are there?', ['15', '16', '17', '18'], 2, 'There are 17 Sustainable Development Goals, running from SDG 1 (No Poverty) to SDG 17 (Partnerships for the Goals).'],
      ['Which country has the largest population in the world (from 2023)?', ['China', 'India', 'United States', 'Indonesia'], 1, 'India overtook China in 2023 to become the most populous country.'],
      ['Who was the first person to walk on the Moon?', ['Buzz Aldrin', 'Yuri Gagarin', 'Neil Armstrong', 'Michael Collins'], 2, 'Neil Armstrong stepped onto the Moon on 20 July 1969 during Apollo 11.'],
      ['What does "UNESCO" stand for?', ['United Nations Educational, Scientific and Cultural Organization', 'United Nations Economic and Social Council', 'United Nations Environment and Security Committee', 'Universal Network for Education, Science and Culture'], 0, 'UNESCO is the United Nations Educational, Scientific and Cultural Organization.'],
      ['Which river flows through Egypt?', ['Amazon', 'Nile', 'Yangtze', 'Danube'], 1, 'The Nile flows north through Egypt into the Mediterranean Sea.'],
      ['What is the capital of Australia?', ['Sydney', 'Melbourne', 'Canberra', 'Perth'], 2, 'Canberra is Australia\'s capital city; Sydney is the largest city.'],
      ['How many wonders of the ancient world were there?', ['Five', 'Six', 'Seven', 'Eight'], 2, 'There were Seven Wonders of the Ancient World; only the Great Pyramid of Giza still stands.'],
      ['What does "GDP" stand for?', ['General Domestic Production', 'Gross Domestic Product', 'Gross Development Plan', 'Global Domestic Price'], 1, 'GDP measures the total value of goods and services produced in a country over a period.'],
      ['Which day is International Day of Education, proclaimed by the UN?', ['January 24', 'September 5', 'October 5', 'December 10'], 0, 'The UN marks International Day of Education on 24 January each year.'],
    ],
    Hard: [
      ['In which year were the Sustainable Development Goals adopted?', ['2000', '2012', '2015', '2019'], 2, 'The 2030 Agenda, including the 17 SDGs, was adopted by UN member states in September 2015.'],
      ['Which Sustainable Development Goal is "Quality Education"?', ['SDG 3', 'SDG 4', 'SDG 5', 'SDG 8'], 1, 'SDG 4 is Quality Education: ensure inclusive and equitable quality education and promote lifelong learning opportunities for all.'],
      ['Complete SDG 4\'s mission: "Ensure inclusive and equitable quality education and promote ______ for all."', ['literacy programmes', 'lifelong learning opportunities', 'free university education', 'digital classrooms'], 1, 'SDG 4 aims to ensure inclusive and equitable quality education and promote lifelong learning opportunities for all.'],
      ['Which UN agency leads global monitoring of education through the Global Education Monitoring Report?', ['UNICEF', 'UNESCO', 'WHO', 'ILO'], 1, 'UNESCO publishes the Global Education Monitoring Report, tracking progress toward SDG 4.'],
      ['What is the capital of Canada?', ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'], 2, 'Ottawa is Canada\'s capital; Toronto is its largest city.'],
      ['Who wrote "The Origin of Species"?', ['Gregor Mendel', 'Charles Darwin', 'Louis Pasteur', 'Alfred Wallace'], 1, 'Charles Darwin published "On the Origin of Species" in 1859, setting out evolution by natural selection.'],
      ['In which year was the United Nations founded?', ['1919', '1939', '1945', '1955'], 2, 'The United Nations was founded on 24 October 1945, after the Second World War.'],
      ['Which country gifted the Statue of Liberty to the United States?', ['United Kingdom', 'France', 'Spain', 'Italy'], 1, 'France gifted the Statue of Liberty to the US in 1886, on the centenary of American independence.'],
      ['What does the acronym "SDG" stand for?', ['Sustainable Development Goals', 'Standard Development Guide', 'Social Development Grants', 'Sustainable Digital Growth'], 0, 'SDG stands for Sustainable Development Goals — 17 global goals agreed by UN member states for 2030.'],
      ['Which is the world\'s most widely spoken first language?', ['English', 'Hindi', 'Mandarin Chinese', 'Spanish'], 2, 'Mandarin Chinese has the largest number of native speakers (roughly 900 million+).'],
    ],
  },
};

const SUBJECTS = Object.keys(RAW);
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const QUIZ_META = { subjects: SUBJECTS, difficulties: DIFFICULTIES, lengths: [5, 10] };

export function getBankQuestions(subject, difficulty, count) {
  const byDiff = RAW[subject]?.[difficulty];
  if (!byDiff) return [];
  const items = byDiff.map(([q, options, answer, explanation]) => ({
    question: q,
    options,
    answer,
    explanation,
  }));
  // Shuffle (Fisher-Yates) so every attempt differs, then take `count`.
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, count).map((item, idx) => ({ id: `bank-${Date.now()}-${idx}`, ...item }));
}
