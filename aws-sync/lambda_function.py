import json
import os
import time
import boto3
from botocore.exceptions import ClientError

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ.get("STATE_TABLE", "EloraCoutureState")
STATE_PREFIX = os.environ.get("STATE_KEY", "elora_state")
CHUNK_SIZE = 280000  # Keep well below DynamoDB's 400 KB item size limit
table = dynamodb.Table(TABLE_NAME)

CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Allow-Methods": "GET,PUT,POST,OPTIONS",
    "Content-Type": "application/json",
    "Cache-Control": "no-store, no-cache, must-revalidate",
}

STRUCTURED_PREFIXES = (
    "CONFIG#",
    "DRESS#",
    "ACCESSORY#",
    "MODEL#",
    "DESIGNER#",
    "USER#",
    "BOOKING#",
    "APPLICATION#",
    "GALLERY#",
    "SHOWROOM#",
)


def _response(status_code, body_dict):
    return {
        "statusCode": status_code,
        "headers": CORS_HEADERS,
        "body": json.dumps(body_dict) if body_dict is not None else "",
    }


def _safe_str(val, max_len=200000):
    s = str(val or "")
    return s if len(s) <= max_len else s[:120] + "...[stored in chunk]"


def _build_structured_records(db_payload, now_ms):
    records = []
    cfg = db_payload.get("siteConfig") or {}
    records.append({
        "id": "CONFIG#site",
        "recordType": "SITE_CONFIG",
        "brandName": cfg.get("brandName", "ÉLORA"),
        "domain": cfg.get("domain", "elora-atelier.in"),
        "email": cfg.get("email", ""),
        "address": cfg.get("address", ""),
        "accentGold": cfg.get("accentGold", "#C6A477"),
        "updatedAt": now_ms,
    })

    for d in db_payload.get("collections") or []:
        rid = f"DRESS#{d.get('id', '')}"
        records.append({
            "id": rid,
            "recordType": "DRESS",
            "sku": str(d.get("sku", "")),
            "name": str(d.get("name", "")),
            "category": str(d.get("category", "")),
            "origin": str(d.get("origin", "")),
            "price": str(d.get("price", "")),
            "craftedBy": str(d.get("craftedBy", "")),
            "material": str(d.get("material", d.get("fabric", ""))),
            "designer": str(d.get("designer", "")),
            "image": _safe_str(d.get("image", "")),
            "updatedAt": now_ms,
        })

    for a in db_payload.get("accessories") or []:
        rid = f"ACCESSORY#{a.get('id', '')}"
        records.append({
            "id": rid,
            "recordType": "ACCESSORY",
            "sku": str(a.get("sku", "")),
            "name": str(a.get("name", "")),
            "category": str(a.get("category", "")),
            "price": str(a.get("price", "")),
            "craftedBy": str(a.get("craftedBy", "")),
            "material": str(a.get("material", "")),
            "image": _safe_str(a.get("image", "")),
            "updatedAt": now_ms,
        })

    for m in db_payload.get("models") or []:
        rid = f"MODEL#{m.get('id', '')}"
        records.append({
            "id": rid,
            "recordType": "MODEL",
            "name": str(m.get("name", "")),
            "gender": str(m.get("gender", "")),
            "height": str(m.get("height", "")),
            "measurements": str(m.get("measurements", "")),
            "location": str(m.get("location", "")),
            "speciality": str(m.get("speciality", "")),
            "photo": _safe_str(m.get("photo", "")),
            "updatedAt": now_ms,
        })

    for des in db_payload.get("designers") or []:
        rid = f"DESIGNER#{des.get('id', '')}"
        records.append({
            "id": rid,
            "recordType": "DESIGNER",
            "name": str(des.get("name", "")),
            "title": str(des.get("title", "")),
            "atelier": str(des.get("atelier", "")),
            "photo": _safe_str(des.get("photo", "")),
            "updatedAt": now_ms,
        })

    for u in db_payload.get("users") or []:
        email = str(u.get("email", "")).lower()
        if not email:
            continue
        records.append({
            "id": f"USER#{email}",
            "recordType": "USER",
            "name": str(u.get("name", "")),
            "email": email,
            "phone": str(u.get("phone", "")),
            "city": str(u.get("city", "")),
            "refNo": str(u.get("refNo", "")),
            "role": str(u.get("role", "ÉLORA Member")),
            "joined": str(u.get("joined", "")),
            "updatedAt": now_ms,
        })

    for r in db_payload.get("references") or []:
        ref_no = str(r.get("refNo", ""))
        if not ref_no:
            continue
        records.append({
            "id": f"BOOKING#{ref_no}",
            "recordType": "BOOKING",
            "refNo": ref_no,
            "category": str(r.get("category", "")),
            "name": str(r.get("name", "")),
            "email": str(r.get("email", "")),
            "phone": str(r.get("phone", "")),
            "subject": str(r.get("subject", "")),
            "status": str(r.get("status", "")),
            "createdAt": str(r.get("createdAt", "")),
            "updatedAt": now_ms,
        })

    for app in db_payload.get("applications") or []:
        records.append({
            "id": f"APPLICATION#{app.get('id', '')}",
            "recordType": "APPLICATION",
            "refNo": str(app.get("refNo", "")),
            "role": str(app.get("role", "")),
            "name": str(app.get("name", "")),
            "location": str(app.get("location", "")),
            "status": str(app.get("status", "")),
            "updatedAt": now_ms,
        })

    for g in db_payload.get("lookbookGallery") or []:
        records.append({
            "id": f"GALLERY#{g.get('id', '')}",
            "recordType": "GALLERY",
            "title": str(g.get("title", "")),
            "category": str(g.get("category", "")),
            "caption": str(g.get("caption", "")),
            "author": str(g.get("author", "")),
            "image": _safe_str(g.get("image", "")),
            "updatedAt": now_ms,
        })

    for s in db_payload.get("indianShowrooms") or []:
        records.append({
            "id": f"SHOWROOM#{s.get('id', '')}",
            "recordType": "SHOWROOM",
            "city": str(s.get("city", "")),
            "state": str(s.get("state", "")),
            "address": str(s.get("address", "")),
            "phone": str(s.get("phone", "")),
            "updatedAt": now_ms,
        })

    return records


def _sync_structured_table_rows(db_payload, now_ms):
    records = _build_structured_records(db_payload, now_ms)
    desired_ids = {rec["id"] for rec in records}

    # Find existing structured keys so deleted dresses/models/users are removed from DynamoDB too
    existing_ids = set()
    scan_kwargs = {"ProjectionExpression": "id"}
    while True:
        resp = table.scan(**scan_kwargs)
        for item in resp.get("Items", []):
            item_id = item.get("id", "")
            if item_id.startswith(STRUCTURED_PREFIXES):
                existing_ids.add(item_id)
        last_key = resp.get("LastEvaluatedKey")
        if not last_key:
            break
        scan_kwargs["ExclusiveStartKey"] = last_key

    stale_ids = existing_ids - desired_ids
    with table.batch_writer() as batch:
        for stale_id in stale_ids:
            batch.delete_item(Key={"id": stale_id})
        for rec in records:
            batch.put_item(Item=rec)

    return len(records)


def lambda_handler(event, context):
    method = (
        event.get("requestContext", {})
        .get("http", {})
        .get("method")
        or event.get("httpMethod", "GET")
    ).upper()

    if method == "OPTIONS":
        return _response(200, {})

    try:
        if method == "GET":
            meta_resp = table.get_item(Key={"id": f"{STATE_PREFIX}_meta"})
            meta = meta_resp.get("Item")

            if not meta:
                legacy = table.get_item(Key={"id": "global_site_state"}).get("Item")
                if legacy and "payload" in legacy:
                    return _response(200, {
                        "db": json.loads(legacy["payload"]),
                        "updatedAt": int(legacy.get("updatedAt", 0)),
                    })
                return _response(200, {"db": None, "updatedAt": 0})

            chunk_count = int(meta.get("chunkCount", 0))
            updated_at = int(meta.get("updatedAt", 0))
            parts = []
            for idx in range(chunk_count):
                chunk_item = table.get_item(Key={"id": f"{STATE_PREFIX}_chunk_{idx}"}).get("Item")
                if not chunk_item:
                    return _response(500, {"error": f"Missing chunk {idx}"})
                parts.append(chunk_item["data"])

            full_json = "".join(parts)
            return _response(200, {
                "db": json.loads(full_json),
                "updatedAt": updated_at,
            })

        if method in ("PUT", "POST"):
            raw_body = event.get("body") or "{}"
            if event.get("isBase64Encoded"):
                import base64
                raw_body = base64.b64decode(raw_body).decode("utf-8")

            body = json.loads(raw_body)
            db_payload = body.get("db")
            if db_payload is None:
                return _response(400, {"error": "Missing 'db' field in request body"})

            serialized = json.dumps(db_payload, separators=(",", ":"))
            chunks = [serialized[i:i + CHUNK_SIZE] for i in range(0, len(serialized), CHUNK_SIZE)]
            now_ms = int(body.get("updatedAt") or time.time() * 1000)

            old_meta = table.get_item(Key={"id": f"{STATE_PREFIX}_meta"}).get("Item")
            old_count = int(old_meta.get("chunkCount", 0)) if old_meta else 0

            for idx, chunk_str in enumerate(chunks):
                table.put_item(
                    Item={
                        "id": f"{STATE_PREFIX}_chunk_{idx}",
                        "data": chunk_str,
                        "updatedAt": now_ms,
                    }
                )

            for stale_idx in range(len(chunks), old_count):
                table.delete_item(Key={"id": f"{STATE_PREFIX}_chunk_{stale_idx}"})

            table.put_item(
                Item={
                    "id": f"{STATE_PREFIX}_meta",
                    "chunkCount": len(chunks),
                    "updatedAt": now_ms,
                    "byteSize": len(serialized),
                }
            )

            # Also persist human-readable rows (DRESS#, MODEL#, USER#, BOOKING#, etc.) in DynamoDB
            record_count = _sync_structured_table_rows(db_payload, now_ms)

            return _response(200, {
                "ok": True,
                "updatedAt": now_ms,
                "chunks": len(chunks),
                "records": record_count,
                "bytes": len(serialized),
            })

        return _response(405, {"error": f"Unsupported method {method}"})

    except ClientError as exc:
        return _response(500, {"error": str(exc)})
    except Exception as exc:
        return _response(500, {"error": str(exc)})
