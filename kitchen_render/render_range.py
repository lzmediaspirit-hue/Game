# Usage: python3 render_range.py <first_frame> <last_frame>
# Renders frames of kitchen_anim.blend to frames/f_####.jpg, skipping frames that already exist.
import bpy, sys, os
here = os.path.dirname(os.path.abspath(__file__))
first, last = int(sys.argv[-2]), int(sys.argv[-1])
bpy.ops.wm.open_mainfile(filepath=os.path.join(here, 'kitchen_anim.blend'))
sc = bpy.context.scene
sc.cycles.device = 'CPU'
sc.render.resolution_percentage = 100
sc.render.use_overwrite = False
sc.render.use_placeholder = False
sc.frame_start, sc.frame_end = first, last
sc.render.filepath = os.path.join(here, 'frames', 'f_')
bpy.ops.render.render(animation=True)
