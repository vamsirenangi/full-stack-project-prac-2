import pytest

P = "/api/v1"
PAYLOAD = {"title":"Test support incident","description":"An application is not responding.","category_id":1,"priority":"high"}


def test_health(client):
    assert client.get("/api/health").json() == {"status":"ok"}


def test_no_auth(client):
    assert client.get(P+"/tickets").status_code == 401


def test_bad_password(client):
    assert client.post(P+"/auth/login",json={"email":"ravi@example.com","password":"incorrect"}).status_code == 401


def test_bad_token(client):
    assert client.get(P+"/tickets",headers={"Authorization":"Bearer invalid"}).status_code == 401


def test_me(client,headers):
    data=client.get(P+"/auth/me",headers=headers["agent"]).json()
    assert data["role"] == "agent"
    assert "password_hash" not in data


def test_agent_sees_all(client,headers):
    data=client.get(P+"/tickets",headers=headers["agent"]).json()
    assert data["total"]==24 and len(data["items"])==10


def test_requester_scope(client,headers):
    data=client.get(P+"/tickets?page_size=100",headers=headers["requester"]).json()
    assert data["total"]==12
    assert all(row["requester"]["email"]=="ravi@example.com" for row in data["items"])


def test_pagination(client,headers):
    a=client.get(P+"/tickets?page=1&page_size=5",headers=headers["agent"]).json()
    b=client.get(P+"/tickets?page=2&page_size=5",headers=headers["agent"]).json()
    assert not set(x["id"] for x in a["items"]) & set(x["id"] for x in b["items"])
    assert a["total"]==b["total"]==24


@pytest.mark.parametrize("query",["page=0","page_size=101","status=invalid","priority=invalid"])
def test_invalid_query(client,headers,query):
    assert client.get(P+"/tickets?"+query,headers=headers["agent"]).status_code==422


def test_search_and_filter(client,headers):
    data=client.get(P+"/tickets?search=vpn&status=open",headers=headers["agent"]).json()
    assert data["total"]==1 and "VPN" in data["items"][0]["title"]


@pytest.mark.parametrize("role,expected_total", [("agent", 6), ("requester", 3)])
def test_filtered_pagination(client, headers, role, expected_total):
    params = {"search": "investigate", "status": "open"}
    url = P + "/tickets"
    response = client.get(url, headers=headers[role], params=params)
    assert response.status_code == 200
    first = response.json()
    assert first["page"] == 1 and first["total"] == expected_total
    assert len(first["items"]) == expected_total

    for page, offset in enumerate(range(0, expected_total, 2), start=1):
        response = client.get(url, headers=headers[role],
                              params={**params, "page": page, "page_size": 2})
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == expected_total and data["page"] == page
        assert data["items"] == first["items"][offset:offset + 2]


def test_other_user_hidden(client,headers):
    ticket=client.get(P+"/tickets",headers=headers["other"]).json()["items"][0]
    for suffix in ("","/comments"):
        assert client.get(P+f"/tickets/{ticket['id']}"+suffix,headers=headers["requester"]).status_code==404
    assert client.post(P+f"/tickets/{ticket['id']}/comments",headers=headers["requester"],json={"body":"Hidden"}).status_code==404


def test_dashboard_scope(client,headers):
    assert client.get(P+"/dashboard",headers=headers["requester"]).json()["total"]==12


def test_agent_list_permissions(client,headers):
    assert client.get(P+"/agents",headers=headers["requester"]).status_code==403
    assert len(client.get(P+"/agents",headers=headers["agent"]).json())==3


def test_audit_role(client,headers):
    assert client.get(P+"/audit",headers=headers["agent"]).status_code==403
    assert len(client.get(P+"/audit",headers=headers["admin"]).json())==24


def test_category_list(client,headers):
    assert len(client.get(P+"/categories",headers=headers["requester"]).json())==4


def test_invalid_category(client,headers):
    assert client.post(P+"/tickets",headers=headers["requester"],json={**PAYLOAD,"category_id":999}).status_code==400


def test_lifecycle(client,headers):
    h=headers["requester"]; agent=headers["agent"]
    r=client.post(P+"/tickets",headers=h,json=PAYLOAD)
    assert r.status_code==201
    ticket=r.json(); path=P+f"/tickets/{ticket['id']}"
    assert ticket["status"]=="open" and ticket["requester"]["email"]=="ravi@example.com"
    assert client.patch(path,headers=h,json={"status":"in_progress"}).status_code==403
    assert client.patch(path,headers=agent,json={"status":"closed"}).status_code==409
    assert client.patch(path,headers=agent,json={"assignee_id":4}).status_code==400
    assert client.patch(path,headers=agent,json={"status":None}).status_code==422
    r=client.patch(path,headers=agent,json={"assignee_id":2,"status":"in_progress"})
    assert r.json()["assignee"]["id"]==2 and r.json()["status"]=="in_progress"
    assert client.post(path+"/comments",headers=h,json={"body":"Thanks for investigating"}).status_code==201
    assert len(client.get(path+"/comments",headers=agent).json())==1
    assert client.patch(path,headers=agent,json={"status":"resolved"}).status_code==200
    assert client.patch(path,headers=agent,json={"status":"closed"}).status_code==200
    assert client.post(path+"/comments",headers=h,json={"body":"More info"}).status_code==409
    logs=client.get(P+"/audit",headers=headers["admin"],params={"ticket_id":ticket["id"]}).json()
    assert len(logs)==5
