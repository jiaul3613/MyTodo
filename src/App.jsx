import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';

import Write from './Component/Write';
import UserForm from './User/UserForm';
import ToDo from './Component/ToDo';

const App = () => {
  
  return (
    <div>
      <Router>
        <Routes>
          <Route path="/" element={<ToDo />} />
          <Route path="/write" element={<Write />}  />
          <Route path="/user" element={<UserForm />} />
          
        </Routes>
      </Router>
    </div>
  )
}

export default App