"""Safe, offline-first QA and analytics practice review."""
import ast
import re
import sqlite3


EXERCISE_IDS = {"test-design", "python", "playwright", "api", "sql", "analysis"}


def _checks(items):
    score=sum(weight for _,passed,weight,_ in items if passed)
    feedback=[{"criterion":name,"passed":bool(passed),"weight":weight,"guidance":guidance} for name,passed,weight,guidance in items]
    return {"score":score,"pass_mark":100,"passed":score==100,"feedback":feedback}


def _contains(text, *patterns):
    return any(re.search(pattern,text,re.I|re.S) for pattern in patterns)


def _has_all(text, *patterns):
    return all(re.search(pattern,text,re.I|re.S) for pattern in patterns)


def review(exercise_id: str, response: str):
    text=response.strip()
    if exercise_id=="test-design":
        return _checks([
            ("Boundary coverage",_has_all(text,r"\b17\b",r"\b18\b",r"\b65\b",r"\b66\b"),25,"Cover all four edge values for the inclusive range: 17, 18, 65 and 66."),
            ("Valid and invalid partitions",_contains(text,r"equivalence|partition|valid|invalid|negative"),25,"Separate valid ages from below-range and above-range inputs."),
            ("Observable expected results",_contains(text,r"expected|should|accept|reject|error message"),25,"Write what the user should see for each case."),
            ("Useful case structure",_contains(text,r"scenario|test case|precondition|steps|input|data"),25,"Give each case an input and a clear action or scenario."),
        ]),None
    if exercise_id in {"python","playwright"}:
        try:
            tree=ast.parse(text or " ")
            syntax=True
        except SyntaxError as e:
            tree=None
            syntax=False
            syntax_error=f"Line {e.lineno}: {e.msg}"
        if exercise_id=="python":
            nodes=list(ast.walk(tree)) if tree else []
            names={n.id for n in nodes if isinstance(n,ast.Name)}
            fields={n.attr for n in nodes if isinstance(n,ast.Attribute)}
            string_keys={n.value for n in nodes if isinstance(n,ast.Constant) and isinstance(n.value,str)}
            return_node=next((n for n in nodes if isinstance(n,ast.Return)),None)
            checks=[
                ("Valid Python syntax",syntax,20,syntax_error if not syntax else "Python parsed successfully. Your code was not executed."),
                ("Defines a reusable function",any(isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) for n in nodes),20,"Put the behaviour in a function so it can be reused and tested."),
                ("Processes each result",any(isinstance(n,(ast.For,ast.ListComp,ast.GeneratorExp)) for n in nodes),20,"Iterate over the result records; handle an empty list naturally."),
                ("Checks the pass field",("passed" in names or "passed" in fields or "passed" in string_keys),20,"Read each record's `passed` value and select failures."),
                ("Returns failed test names",return_node is not None and return_node.value is not None and any(isinstance(n,(ast.List,ast.ListComp,ast.Call)) for n in ast.walk(return_node.value)),20,"Return a list of failed names instead of printing the answer."),
            ]
        else:
            nodes=list(ast.walk(tree)) if tree else []
            src=text.lower()
            checks=[
                ("Valid Python syntax",syntax,20,syntax_error if not syntax else "Python parsed successfully. Browser actions were not executed."),
                ("Uses a user-facing locator","get_by_role" in src or "get_by_label" in src or "get_by_placeholder" in src,20,"Locate the sign-in control by its accessible role or label."),
                ("Performs the user action",".click(" in src and ("fill(" in src or "press(" in src),20,"Enter the test data and activate Sign in."),
                ("Asserts the outcome","expect(" in src and ("to_be_visible" in src or "to_have_text" in src),20,"Assert that the order confirmation is visible and contains the expected status."),
                ("Avoids fixed sleeps","time.sleep" not in src and "wait_for_timeout" not in src,20,"Wait on a locator or assertion; fixed delays make UI tests flaky."),
            ]
        return _checks(checks),None
    if exercise_id=="api":
        return _checks([
            ("Successful request and response",_contains(text,r"201|200|success|created|order id|identifier"),25,"Describe the successful status and verify the returned order identifier."),
            ("Invalid input case",_contains(text,r"invalid|negative|missing|quantity|400|422|reject"),25,"Include a malformed or invalid quantity and its expected client error."),
            ("Response contract",_contains(text,r"schema|field|json|type|response body|total"),25,"Check required response fields, types and calculated values."),
            ("Auth or duplicate risk",_contains(text,r"auth|token|unauthori|permission|duplicate|idempot|retry"),25,"Check authorization and explain how a retry avoids duplicate orders."),
        ]),None
    if exercise_id=="analysis":
        return _checks([
            ("Checks source quality",_contains(text,r"missing|null|dtype|type|duplicate|unique"),25,"Inspect data types, missing values and duplicate order IDs before calculating."),
            ("Defines the metric",_contains(text,r"revenue|units?\s*\*|price|sum|formula|metric"),25,"State the revenue formula and whether returns or discounts are included."),
            ("Groups at the right grain",_contains(text,r"group|region|month|order|segment|aggregate"),25,"Name the group and period; avoid counting an order once per line by mistake."),
            ("Qualifies the conclusion",_contains(text,r"caveat|limitation|sample|evidence|cannot conclude|uncertain|recommend"),25,"Separate the observed change from a causal claim and state one limitation."),
        ]),None
    if exercise_id=="sql":
        return _run_sql(text)
    raise ValueError("Unknown practice activity")


def _run_sql(query):
    conn=sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE training_sales(order_id INTEGER, region TEXT, product TEXT, units INTEGER, unit_price REAL)")
    conn.executemany("INSERT INTO training_sales VALUES(?,?,?,?,?)",[(101,"North","Widget",2,15.0),(102,"North","Gadget",1,40.0),(103,"South","Gadget",3,40.0),(104,"South","Widget",1,15.0),(105,"West","Widget",4,15.0),(106,"West","Gadget",2,40.0)])
    def authorize(action,arg1,arg2,database,source):
        allowed={sqlite3.SQLITE_SELECT,sqlite3.SQLITE_READ,sqlite3.SQLITE_FUNCTION,sqlite3.SQLITE_RECURSIVE}
        if action not in allowed:return sqlite3.SQLITE_DENY
        if action==sqlite3.SQLITE_READ and arg1!="training_sales":return sqlite3.SQLITE_DENY
        return sqlite3.SQLITE_OK
    conn.set_authorizer(authorize)
    try:
        if not re.match(r"^\s*(SELECT|WITH)\b",query,re.I):
            raise ValueError("Only a read-only SELECT or WITH query is accepted.")
        cursor=conn.execute(query)
        columns=[d[0] for d in (cursor.description or [])]
        data=cursor.fetchmany(51)
        if len(data)>50:raise ValueError("Limit the result to 50 rows or fewer.")
        rows=[dict(zip(columns,row)) for row in data]
        lower={c.lower():c for c in columns}
        region_col=lower.get("region")
        revenue_col=next((c for c in columns if "revenue" in c.lower() or "sales" in c.lower()),None)
        expected={"North":70.0,"South":135.0,"West":140.0}
        actual={str(r[region_col]):float(r[revenue_col]) for r in rows} if region_col and revenue_col else {}
        checks=[
            ("Read-only query executed",True,20,"The query ran against an isolated in-memory training dataset; no application tables were exposed."),
            ("Groups by region",region_col is not None,20,"Return a `region` column so the business grouping is visible."),
            ("Calculates sales revenue",revenue_col is not None,20,"Calculate revenue as units multiplied by unit_price and name it revenue."),
            ("Matches expected totals",actual.keys()==expected.keys() and all(abs(actual[k]-v)<0.01 for k,v in expected.items()),40,"Expected North 70, South 135 and West 140. Check aggregation and grouping."),
        ]
        result=_checks(checks)
        result["query_result"]={"columns":columns,"rows":rows}
        return result,None
    except (sqlite3.Error,ValueError) as e:
        return _checks([("Read-only training query",False,100,str(e))]),{"error":str(e)}
    finally:
        conn.close()
