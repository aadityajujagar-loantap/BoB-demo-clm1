const MobileBlocked = () => {
  return (
    <div style={{
      height: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      padding: "20px"
    }}>
      <div>
        <h2>Desktop Only Application</h2>
        <p>
          This application is not supported on mobile devices.
          <br />
          Please open it on a laptop or desktop.
        </p>
      </div>
    </div>
  );
};

export default MobileBlocked;
