import Home from './components/pages/Home';
import About from './components/pages/About';
import Services from './components/pages/Services';
import ServiceDetails from './components/pages/ServiceDetails';
import Contact from './components/pages/Contact';
import QuoteLister from './components/pages/QuoteLister';
import QuoteBuilder from './components/pages/QuoteBuilder';
import Pagenotfound from './components/pages/PageNotFound';
import { Route, Routes } from 'react-router-dom'
import { DataProvider } from './context/DataContext';

function App() {


  return (
    <div className="App">
      <DataProvider>
        <Routes>
          <Route exact path="/" element={<Home/>}></Route>
          <Route exact path="/about" element={<About/>}></Route>
          <Route exact path="/services" element={<Services/>}></Route>
          <Route exact path="/services/:categoryId" element={<ServiceDetails/>}></Route>
          <Route exact path="/contact" element={<Contact/>}></Route>
          <Route exact path="/get-a-quote" element={<QuoteLister/>}></Route>
          <Route exact path="/get-a-quote/add" element={<QuoteBuilder/>}></Route>
          <Route exact path='/*' element={<Pagenotfound/>}></Route>
        </Routes>
      </DataProvider>
    </div>
  );
}

export default App;
