import { useGetAccountInfoQuery } from "../store/api/userApiSlice";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";

const Header = () => {
    const userId = Cookies.get("userId");
    const userRole = Cookies.get("userRole");
    const [name, setName] = useState("");
    const { data: accountInfo } = useGetAccountInfoQuery(Number(userId));

    if (userRole === "admin") {
        return <div className="flex justify-end bg-slate-100 p-4"><h1 className="text-sm text-gray-800">admin</h1></div>;
    }

    useEffect(() => {
        if (accountInfo) {
            setName(
                (accountInfo[0].firstname && accountInfo[0].lastname)
                    ? accountInfo[0].firstname + " " + accountInfo[0].lastname
                    : "Error"
            );
        }
    }, [accountInfo]);

    return (
        <div className="flex justify-end bg-slate-100 p-4">
            <h1 className="text-sm text-gray-800">{name}</h1>
        </div>
    );
};

export default Header;