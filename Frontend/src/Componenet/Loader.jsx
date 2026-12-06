import React from "react";
import "../feature/shared/style/loader.scss"

const Loader = () => {
    return (
        <div className="app-loader">
            <div className="loader-spinner"></div>
            <h2>Loading SnapSphere...</h2>
            <p>Please wait a moment</p>
        </div>
    );
};

export default Loader;