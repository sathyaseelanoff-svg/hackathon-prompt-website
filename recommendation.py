#!/usr/bin/env python3
r"""Explainable recommendation scorer for ARR Finance; standard library only."""
import argparse, json, sys

def score_vehicle(v, p):
    score, reasons = 0.0, []
    budget = float(p.get("budget", 0) or 0)
    price = float(v.get("price", 0) or 0)
    if budget:
        if price <= budget:
            score += 40; reasons.append("within your budget")
        else:
            score += max(0, 20 - 20 * (price-budget) / budget)
            reasons.append("above your stated budget")
    for key, field, points in [("fuel","fuel",20),("body","body_type",20),("transmission","transmission",10)]:
        wanted = p.get(key, "Any")
        if wanted == "Any" or str(wanted).lower() == str(v.get(field,"")).lower():
            score += points
            if wanted != "Any": reasons.append(f"matches {wanted} {key}")
    if float(v.get("mileage",0) or 0) >= float(p.get("min_mileage",0) or 0):
        score += 10; reasons.append("meets your mileage target")
    return round(score,1), reasons

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--json", required=True)
    args=ap.parse_args()
    payload=json.loads(args.json)
    ranked=[]
    for v in payload.get("vehicles",[]):
        s, why=score_vehicle(v,payload)
        v["score"]=s
        v["reason"]=", ".join(why) if why else "Limited preference match; review specifications."
        ranked.append(v)
    ranked.sort(key=lambda x:x["score"], reverse=True)
    print(json.dumps(ranked))
if __name__=="__main__":
    main()
