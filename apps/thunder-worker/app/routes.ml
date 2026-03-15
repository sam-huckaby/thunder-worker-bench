let find_substring haystack needle =
  let haystack_length = String.length haystack in
  let needle_length = String.length needle in
  let rec loop index =
    if index + needle_length > haystack_length then None
    else if String.sub haystack index needle_length = needle then Some index
    else loop (index + 1)
  in
  if needle_length = 0 then Some 0 else loop 0

let compact_string value =
  value |> String.to_seq
  |> Seq.filter (fun char -> char <> ' ' && char <> '\n' && char <> '\r' && char <> '\t')
  |> String.of_seq

let extract_between value prefix suffix_char =
  match find_substring value prefix with
  | None -> ""
  | Some prefix_index ->
      let start_index = prefix_index + String.length prefix in
      let rec consume current_index =
        if current_index >= String.length value then current_index
        else if value.[current_index] = suffix_char then current_index
        else consume (current_index + 1)
      in
      let finish_index = consume start_index in
      String.sub value start_index (finish_index - start_index)

let parse_transform_request body =
  let compact_body = compact_string body in
  let name = extract_between compact_body "\"name\":\"" '"' in
  let items_blob = extract_between compact_body "\"items\":[" ']' in
  let items =
    if items_blob = "" then []
    else
      items_blob |> String.split_on_char ','
      |> List.map (fun item ->
             let item_length = String.length item in
             if item_length >= 2 then String.sub item 1 (item_length - 2) else item)
  in
  (name, items)

let bool_json value =
  if value then "true" else "false"

let app =
  Thunder.router
    [
      Thunder.get "/health"
        (Thunder.handler (fun _ -> Thunder.json "{\"ok\":true}"));
      Thunder.get "/hello"
        (Thunder.handler (fun _ -> Thunder.text "hello world"));
      Thunder.get "/items/:id"
        (Thunder.handler (fun request ->
             let id = Option.value (Thunder.Request.param request "id") ~default:"" in
             let expand = Option.value (Thunder.Request.query request "expand") ~default:"false" = "true" in
             Thunder.json
               (Printf.sprintf "{\"id\":\"%s\",\"expand\":%s}" id (bool_json expand))));
      Thunder.post "/echo-json"
        (Thunder.handler (fun request -> Thunder.json (Thunder.Request.body_string request)));
      Thunder.post "/transform-json"
        (Thunder.handler (fun request ->
             let name, items = parse_transform_request (Thunder.Request.body_string request) in
             Thunder.json
               (Printf.sprintf
                  "{\"name\":\"%s\",\"itemCount\":%d,\"joined\":\"%s\"}"
                  (String.uppercase_ascii name)
                  (List.length items)
                  (String.concat "," items))));
      Thunder.get "/headers-check"
        (Thunder.handler (fun request ->
             let value = Option.value (Thunder.Request.header request "x-demo") ~default:"" in
             Thunder.json (Printf.sprintf "{\"xDemo\":\"%s\"}" value)));
    ]
