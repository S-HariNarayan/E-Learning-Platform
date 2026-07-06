require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

const assessmentsData = [
  {
    title: 'Complete JavaScript Bootcamp 2024',
    questions: [
      { text: "Which keyword is used to declare a variable that cannot be reassigned?", options: ["var", "let", "const", "static"], correctAnswer: 2, explanation: "const declares a variable that cannot be reassigned." },
      { text: "What is the output of typeof null?", options: ["'null'", "'object'", "'undefined'", "'string'"], correctAnswer: 1, explanation: "In JavaScript, typeof null is an 'object', which is a known bug." },
      { text: "Which symbol is used for strict equality comparison?", options: ["=", "==", "===", "!=="], correctAnswer: 2, explanation: "=== checks both value and type for strict equality." },
      { text: "How do you add an element to the end of an array?", options: ["arr.unshift()", "arr.push()", "arr.pop()", "arr.shift()"], correctAnswer: 1, explanation: "push() adds an element to the end of an array." },
      { text: "What does 'NaN' stand for?", options: ["Not a Null", "Not a Number", "New Array Notation", "None and Null"], correctAnswer: 1, explanation: "NaN stands for Not a Number." },
      { text: "Which method converts a JSON string to a JavaScript object?", options: ["JSON.stringify()", "JSON.parse()", "JSON.toObject()", "JSON.convert()"], correctAnswer: 1, explanation: "JSON.parse() parses a JSON string, constructing the JS value or object described by the string." },
      { text: "What is the purpose of setTimeout?", options: ["To delay execution of a function", "To execute a function repeatedly", "To pause the main thread", "To set the time of the browser"], correctAnswer: 0, explanation: "setTimeout executes a function after waiting a specified number of milliseconds." },
      { text: "What does DOM stand for?", options: ["Data Object Model", "Document Object Model", "Document Output Module", "Digital Object Method"], correctAnswer: 1, explanation: "DOM stands for Document Object Model." },
      { text: "Which keyword is used to handle exceptions in JavaScript?", options: ["try...catch", "if...else", "throw...error", "catch...finally"], correctAnswer: 0, explanation: "The try...catch statement marks a block of statements to try and specifies a response if an exception is thrown." },
      { text: "What is a closure in JavaScript?", options: ["A function having access to its parent scope", "A way to close a window", "A method to end a loop", "A syntax error"], correctAnswer: 0, explanation: "A closure is the combination of a function and the lexical environment within which that function was declared." },
      { text: "Which array method creates a new array with all elements that pass the test implemented by the provided function?", options: ["map()", "filter()", "reduce()", "forEach()"], correctAnswer: 1, explanation: "filter() creates a new array with all elements that pass the test." },
      { text: "What is the difference between let and var?", options: ["var is block scoped, let is function scoped", "let is block scoped, var is function scoped", "They are identical", "let is for numbers, var is for strings"], correctAnswer: 1, explanation: "let allows you to declare variables that are limited to the scope of a block statement, unlike var." },
      { text: "How do you create an arrow function?", options: ["function() => {}", "() => {}", "=> function() {}", "arrow() {}"], correctAnswer: 1, explanation: "() => {} is the syntax for an arrow function expression." },
      { text: "Which statement is true about promises?", options: ["They are synchronous", "They have three states: pending, fulfilled, rejected", "They only resolve successfully", "They replace callbacks entirely"], correctAnswer: 1, explanation: "A Promise is in one of these states: pending, fulfilled, or rejected." },
      { text: "What does the 'this' keyword refer to in a regular function call?", options: ["The function itself", "The global object", "The document object", "Undefined"], correctAnswer: 1, explanation: "In a regular function call in non-strict mode, 'this' refers to the global object (window in browsers)." }
    ]
  },
  {
    title: 'React.js - The Complete Guide',
    questions: [
      { text: "What is React primarily used for?", options: ["Server-side routing", "Building user interfaces", "Database management", "Data analysis"], correctAnswer: 1, explanation: "React is a JavaScript library for building user interfaces." },
      { text: "What hook is used to manage state in a functional component?", options: ["useEffect", "useReducer", "useState", "useContext"], correctAnswer: 2, explanation: "useState is a Hook that lets you add React state to function components." },
      { text: "What is JSX?", options: ["A new programming language", "A syntax extension for JavaScript", "A built-in React component", "A CSS framework"], correctAnswer: 1, explanation: "JSX is a syntax extension for JavaScript, recommended for describing what the UI should look like in React." },
      { text: "Which hook is used to perform side effects?", options: ["useState", "useEffect", "useMemo", "useRef"], correctAnswer: 1, explanation: "The Effect Hook lets you perform side effects in function components." },
      { text: "How do you pass data from a parent to a child component?", options: ["Using state", "Using context", "Using props", "Using Redux"], correctAnswer: 2, explanation: "Props (properties) are used to pass data from parent to child components." },
      { text: "What is the Virtual DOM?", options: ["A direct copy of the browser's DOM", "An in-memory representation of the real DOM", "A CSS styling technique", "A database system"], correctAnswer: 1, explanation: "The virtual DOM is a programming concept where an ideal, or 'virtual', representation of a UI is kept in memory and synced with the 'real' DOM." },
      { text: "What is the purpose of a key prop in lists?", options: ["To style the list items", "To help React identify which items have changed", "To sort the list", "To encrypt the data"], correctAnswer: 1, explanation: "Keys help React identify which items have changed, are added, or are removed." },
      { text: "How can you prevent a component from re-rendering?", options: ["Using React.memo", "Using useEffect", "Using usePrevent", "It's impossible"], correctAnswer: 0, explanation: "React.memo is a higher order component. If your component renders the same result given the same props, you can wrap it in a call to React.memo." },
      { text: "What does 'lifting state up' mean?", options: ["Moving state to a child component", "Moving state to a common ancestor", "Removing state entirely", "Using a global state manager"], correctAnswer: 1, explanation: "Often, several components need to reflect the same changing data. We recommend lifting the shared state up to their closest common ancestor." },
      { text: "Which tool is commonly used to bundle React applications?", options: ["npm", "Babel", "Webpack/Vite", "ESLint"], correctAnswer: 2, explanation: "Webpack and Vite are popular module bundlers used for React applications." },
      { text: "What is React Context used for?", options: ["To replace local state completely", "To pass data through the component tree without having to pass props down manually at every level", "To handle asynchronous API calls", "To style components"], correctAnswer: 1, explanation: "Context provides a way to pass data through the component tree without having to pass props down manually at every level." },
      { text: "What does strict mode do in React?", options: ["Speeds up the application", "Highlights potential problems in an application", "Enforces strict TypeScript rules", "Prevents all errors"], correctAnswer: 1, explanation: "StrictMode is a tool for highlighting potential problems in an application. Like Fragment, StrictMode does not render any visible UI." },
      { text: "What is a Higher-Order Component (HOC)?", options: ["A component that renders other components", "A function that takes a component and returns a new component", "A component connected to Redux", "A component with complex state"], correctAnswer: 1, explanation: "A higher-order component is a function that takes a component and returns a new component." },
      { text: "How do you handle routing in a standard React application?", options: ["Using built-in React router", "Using react-router-dom", "Using standard anchor tags", "Routing is automatic"], correctAnswer: 1, explanation: "React doesn't have built-in routing. react-router-dom is the standard library for routing in React." },
      { text: "What is the use of the useRef hook?", options: ["To trigger re-renders", "To access a DOM element directly or keep a mutable value without triggering re-renders", "To fetch data", "To define a component reference"], correctAnswer: 1, explanation: "useRef returns a mutable ref object whose .current property is initialized to the passed argument. The returned object will persist for the full lifetime of the component." }
    ]
  },
  {
    title: 'Python for Data Science',
    questions: [
      { text: "Which library is primarily used for data manipulation and analysis in Python?", options: ["Matplotlib", "Pandas", "Scikit-Learn", "Flask"], correctAnswer: 1, explanation: "Pandas provides high-performance, easy-to-use data structures, and data analysis tools." },
      { text: "What is NumPy mainly used for?", options: ["Web scraping", "Numerical computing and working with arrays", "Building web apps", "Data visualization"], correctAnswer: 1, explanation: "NumPy is the fundamental package for scientific computing with Python, heavily focused on array operations." },
      { text: "Which library is considered the standard for basic data visualization in Python?", options: ["Seaborn", "Bokeh", "Matplotlib", "Plotly"], correctAnswer: 2, explanation: "Matplotlib is a comprehensive library for creating static, animated, and interactive visualizations in Python." },
      { text: "What is a DataFrame in Pandas?", options: ["A 1-dimensional array", "A 2-dimensional labeled data structure", "A 3-dimensional tensor", "A simple list"], correctAnswer: 1, explanation: "A DataFrame is a 2-dimensional labeled data structure with columns of potentially different types." },
      { text: "Which function is used to read a CSV file using Pandas?", options: ["pd.read_excel()", "pd.open_csv()", "pd.read_csv()", "pd.load_csv()"], correctAnswer: 2, explanation: "pd.read_csv() is used to read a comma-separated values (csv) file into DataFrame." },
      { text: "What does Scikit-Learn provide?", options: ["Web frameworks", "Machine learning algorithms and tools", "Database connectors", "GUI development kits"], correctAnswer: 1, explanation: "Scikit-Learn features various classification, regression and clustering algorithms." },
      { text: "How do you check the first 5 rows of a Pandas DataFrame named 'df'?", options: ["df.head()", "df.first(5)", "df.top()", "df.show(5)"], correctAnswer: 0, explanation: "The head() function returns the first n rows for the object based on position. It is useful for quickly testing if your object has the right type of data in it." },
      { text: "What is the purpose of the 'iloc' property in Pandas?", options: ["Label-based indexing", "Integer-location based indexing", "Condition-based filtering", "String-based search"], correctAnswer: 1, explanation: "iloc is primarily integer position based (from 0 to length-1 of the axis), but may also be used with a boolean array." },
      { text: "Which function handles missing data by dropping it in Pandas?", options: ["df.fillna()", "df.replace()", "df.dropna()", "df.remove_null()"], correctAnswer: 2, explanation: "dropna() removes missing values." },
      { text: "What type of plot would you use to show the distribution of a single numerical variable?", options: ["Scatter plot", "Line plot", "Histogram", "Pie chart"], correctAnswer: 2, explanation: "A histogram is a representation of the distribution of data." },
      { text: "In Scikit-Learn, what method is generally used to train a model?", options: ["model.train()", "model.fit()", "model.predict()", "model.learn()"], correctAnswer: 1, explanation: "The fit() method takes the training data as arguments to train the model." },
      { text: "What is Seaborn?", options: ["A machine learning library", "A statistical data visualization library based on matplotlib", "A web framework", "A database engine"], correctAnswer: 1, explanation: "Seaborn provides a high-level interface for drawing attractive and informative statistical graphics." },
      { text: "What does a Jupyter Notebook provide?", options: ["A compiled environment", "An interactive computational environment", "A server management tool", "A database administration interface"], correctAnswer: 1, explanation: "Jupyter Notebook allows you to create and share documents that contain live code, equations, visualizations and narrative text." },
      { text: "How do you group data in Pandas?", options: ["df.aggregate()", "df.summarize()", "df.groupby()", "df.cluster()"], correctAnswer: 2, explanation: "groupby() operation involves some combination of splitting the object, applying a function, and combining the results." },
      { text: "Which metric is commonly used to evaluate a regression model?", options: ["Accuracy", "F1 Score", "Mean Squared Error (MSE)", "Precision"], correctAnswer: 2, explanation: "MSE measures the average of the squares of the errors—that is, the average squared difference between the estimated values and the actual value." }
    ]
  }
];

const addAssessments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    for (const data of assessmentsData) {
      const course = await Course.findOne({ title: data.title });
      if (!course) {
        console.log(`Course not found: ${data.title}`);
        continue;
      }

      // Check if quiz already exists
      let quiz = await Quiz.findOne({ course: course._id });
      if (!quiz) {
        quiz = await Quiz.create({
          title: `${course.title} - Final Assessment`,
          course: course._id,
          passingScore: 50
        });
        console.log(`Created Quiz for ${course.title}`);
      } else {
        console.log(`Quiz already exists for ${course.title}`);
      }

      // Add questions
      // First, let's delete existing questions for this course to avoid duplicates if script is run multiple times
      await Question.deleteMany({ course: course._id });

      const questionsToInsert = data.questions.map(q => ({
        ...q,
        course: course._id,
        difficulty: course.difficulty || 'beginner'
      }));

      await Question.insertMany(questionsToInsert);
      console.log(`Added ${questionsToInsert.length} questions for ${course.title}`);
    }

    console.log('Finished adding assessments.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

addAssessments();
