import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiSearch, FiX, FiChevronRight, FiUsers } from "react-icons/fi";
import FormGroup from "./FormGroup";
import { getAllUsersApi } from "../feature/auth/services/auth.api";
import "../feature/auth/style/searchBarPage.scss";
import Navbar from "./Navbar";


const DEFAULT_AVATAR =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 150 150'>
            <rect width='150' height='150' fill='#e5e7eb'/>
            <circle cx='75' cy='58' r='26' fill='#9ca3af'/>
            <ellipse cx='75' cy='130' rx='46' ry='34' fill='#9ca3af'/>
        </svg>`
    );

const SearchBarPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const urlQuery = searchParams.get("q") || "";

    const [search, setSearch] = useState(urlQuery);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const activeSearchText = useRef("");
    const navigate = useNavigate();

    const handleGetAllUsers = async (searchText = "", page = 1, limit = 10) => {
        try {
            setLoading(true);
            activeSearchText.current = searchText;

            const data = await getAllUsersApi(searchText, page, limit);

            if (activeSearchText.current === searchText) {
                if (data?.users) {
                    setUsers(data.users);
                } else {
                    setUsers([]);
                }
            }
        } catch (error) {
            console.log(error);
        } finally {
            if (activeSearchText.current === searchText) {
                setLoading(false);
            }
        }
    };

    // Navbar se (ya URL se) query change ho to input bhi update ho
    useEffect(() => {
        setSearch(urlQuery);
    }, [urlQuery]);

    // Debounced search
    useEffect(() => {
        if (!search.trim()) {
            setUsers([]);
            setLoading(false);
            activeSearchText.current = "";
            return;
        }

        const delay = setTimeout(() => {
            handleGetAllUsers(search.trim());
        }, 350);

        return () => clearTimeout(delay);
    }, [search]);

    // Page ke input se type karne par URL bhi update ho
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearch(value);
        setSearchParams(value ? { q: value } : {}, { replace: true });
    };

    return (
        <div className="sp-search-page">
            <Navbar />

            <div className="sp-search-wrap">
                <div className="sp-search-header">
                    <h2>Explore & Search</h2>
                    <p>Find creators, friends, and profiles across SnapSphere</p>

                    <div className="sp-search-box">
                        {loading ? (
                            <div className="sp-search-spinner"></div>
                        ) : (
                            <FiSearch className="sp-search-icon" />
                        )}

                        <FormGroup
                            label=""
                            type="text"
                            placeholder="Search by name or username"
                            value={search}
                            onChange={handleSearchChange}
                        />

                        {search && (
                            <button
                                type="button"
                                className="sp-clear-btn"
                                onClick={() => handleSearchChange({ target: { value: "" } })}
                            >
                                <FiX />
                            </button>
                        )}
                    </div>
                </div>

                {!search.trim() && (
                    <div className="sp-default-state">
                        <div className="sp-default-icon">
                            <FiUsers />
                        </div>
                        <h3>Search for people</h3>
                        <p>Start typing a name or username to see matches.</p>
                    </div>
                )}

                {!loading && search.trim() && users.length > 0 && (
                    <div className="sp-results-label">People ({users.length})</div>
                )}

                {!loading && search.trim() && users.length === 0 && (
                    <p className="sp-empty-text">No results found.</p>
                )}

                {search.trim() && (
                    <div
                        className="sp-search-results"
                        style={{ opacity: loading ? 0.7 : 1, transition: "opacity 0.15s ease" }}
                    >
                        {users.map((user) => (
                            <div
                                key={user._id}
                                className="sp-user-card"
                                onClick={() => navigate(`/user/${user._id}`)}
                            >
                                <div className="sp-user-left">
                                    <div className="sp-avatar">
                                        <img
                                            src={user.profileImage || DEFAULT_AVATAR}
                                            alt={user.username}
                                        />
                                    </div>

                                    <div className="sp-user-info">
                                        <h4>{user.username}</h4>
                                        <p>@{user.username}</p>
                                    </div>
                                </div>

                                <FiChevronRight className="sp-arrow" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchBarPage;
