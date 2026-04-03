import React, { useState } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import Navbar from "./components/Layout/Navbar";
import Scheduler from "./components/Scheduler/Scheduler";
import AppointmentsList from "./components/Scheduler/AppointmentsList";
import StaffView from "./components/Scheduler/StaffView";
import "./App.css";

const AppContent = () => {
  const [activeTab, setActiveTab] = useState("scheduler");

  return (
    <div className="app-root">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="app-main">
        {activeTab === "scheduler" && <Scheduler />}
        {activeTab === "appointments" && <AppointmentsList />}
        {activeTab === "staff" && <StaffView />}
      </main>
    </div>
  );
};

const App = () => (
  <Provider store={store}>
    <AppContent />
  </Provider>
);

export default App;
