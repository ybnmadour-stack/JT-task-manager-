import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="home-container">
      <section className="home-glass-card">
        <h1>
          Welcome to JT Task
          <br />
          Manager
        </h1>

        <div className="home-buttons">
          <Link to="/list" className="home-btn">
            View Tasks
          </Link>

          <Link to="/calendar" className="home-btn">
            Calendar
          </Link>

          <Link to="/add" className="home-btn">
            Add Task
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;