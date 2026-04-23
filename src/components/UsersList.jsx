// import { collection, getDocs } from 'firebase/firestore';
// import { useEffect, useState } from 'react';
// import { db } from '../firebase';

// const UsersList = ({ currentUser, setChatWith }) => {
//   const [users, setusers] = useState([]);

//   useEffect(() => {
//     const getUsers = async() => {
//       const snapShot = await getDocs(collection(db,"users"));
//       const userData = snapShot.docs.map(doc => doc.data());
//       const filterCurrentUser = userData.filter(item => item.uid !== currentUser.uid)
//       setusers(filterCurrentUser)
//     }
//     getUsers()
//   }, [currentUser]);
//   return (
//     <div>
//       <div>
//       {users.map(user => (
//         <div key={user.uid} onClick={() => setChatWith(user)}>
//           {user.name}
//         </div>
//       ))}
//     </div>
//     </div>
//   );
// }

// export default UsersList;
