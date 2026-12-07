import test from "node:test";
import assert from "node:assert/strict";
import {CreateTabSessions} from "../tab_sessions.js";

test("tab logins and logout are independent, and shared cookies do not authenticate", () => {
    const sessions = CreateTabSessions();
    try {
        const adminToken = sessions.create({id: 1, username: "admin"});
        const jakeToken = sessions.create({id: 2, username: "jakephillip"});
        assert.notEqual(adminToken, jakeToken);

        function request(token) {
            const req = {headers: {cookie: "connect.sid=old-shared-cookie"}};
            if (token) req.headers.authorization = `Bearer ${token}`;
            sessions.middleware(req, {}, () => {});
            return req;
        }
        assert.equal(request(adminToken).session.user.username, "admin");
        assert.equal(request(jakeToken).session.user.username, "jakephillip");
        assert.equal(request().session.user, undefined);
        assert.equal(request("forged-token").session.user, undefined);
        request(jakeToken).session.destroy(() => {});
        assert.equal(request(jakeToken).session.user, undefined);
        assert.equal(request(adminToken).session.user.username, "admin");
    } finally {
        sessions.close();
    }
});
