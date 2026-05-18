import json
import os
import sys
from html.parser import HTMLParser

class BookmarkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = [{'type': 'root', 'children': []}]
        self.current_tag = None
        self.current_h3_text = ''
        self.current_a_text = ''
        self.current_a_href = ''

    def handle_starttag(self, tag, attrs):
        self.current_tag = tag
        if tag == 'h3': self.current_h3_text = ''
        elif tag == 'a': 
            self.current_a_text = ''
            self.current_a_href = dict(attrs).get('href', '')

    def handle_data(self, data):
        if self.current_tag == 'h3': self.current_h3_text += data
        elif self.current_tag == 'a': self.current_a_text += data

    def handle_endtag(self, tag):
        if tag == 'h3':
            folder = {'type': 'folder', 'name': self.current_h3_text.strip(), 'children': []}
            if len(self.stack) > 0: self.stack[-1]['children'].append(folder)
            self.stack.append(folder)
        elif tag == 'a':
            link = {'type': 'link', 'name': self.current_a_text.strip(), 'url': self.current_a_href}
            if len(self.stack) > 0: self.stack[-1]['children'].append(link)
        elif tag == 'dl':
            if len(self.stack) > 1: self.stack.pop()

with open('finalDSAsheet.html', 'r', encoding='utf-8') as f:
    html_content = f.read()

parser = BookmarkParser()
parser.feed(html_content)

def find_dsa_node(node):
    if node.get('name') == 'DSA Sheet': return node
    if 'children' in node:
        for c in node['children']:
            res = find_dsa_node(c)
            if res: return res
    return None

dsa_node = find_dsa_node(parser.stack[0]) or parser.stack[0]

os.makedirs('DSA-Tracker', exist_ok=True)
with open('DSA-Tracker/data.js', 'w', encoding='utf-8') as f:
    f.write('const dsaData = ')
    json.dump(dsa_node.get('children', []), f, indent=2)
    f.write(';')
print("Successfully generated data.js")
