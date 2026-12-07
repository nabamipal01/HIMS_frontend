import { useEffect } from "react";
import api from "../../../services/api/axios";

function Profile() {
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/profile/");
        console.log(response.data);
      } catch (error) {
        console.error("API request failed:", error);
      }
    };

    fetchProfile();
  }, []);

  return (
    <div>
      <h1>My Profile</h1>
      <p>Check the browser console for the profile response.</p>
    </div>
  );
}

export default Profile;